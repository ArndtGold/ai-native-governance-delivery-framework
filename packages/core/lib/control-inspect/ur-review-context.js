import { captureControlScope, READ_LIMITS, fail } from '../control-read/snapshot.js';
import { reviewDocuments } from '../control-read/review-documents.js';
import { readSelectedRun } from '../control-state/run-state-reader.js';
import { parseReviewSelector, ruleMatcher } from './ur-review-query.js';
import { digest, ruleSources, comparisonSources } from './ur-review-sources.js';

const TTL = 120000;
// Keep a normal dependency chain in one response. Page long chains well
// below the shared output ceiling, including escaping and provenance.
const PAGE = 48;
const unavailable = reason => ({ available: false, reason, authorizes: false });
const limited = () => ({ available: true, coverage: 'limited', authorizes: false, passages: [] });

// Prefer coverage of distinct query terms over any single rare word. Break
// ties by rarity of matched terms, then of repeated terms, then by total
// occurrences. Only eligible lines contribute to frequencies and ties.
function rulePassages(sources, matcher) {
  const hits = [], frequency = Array(matcher.size).fill(0);
  for (const doc of sources) {
    const lines = doc.text.split(/\r?\n/u);
    for (let i = 0; i < lines.length; i++) {
      const text = lines[i];
      if (text.length > 4096) continue;
      const match = matcher.match(text);
      if (!match.mask) continue;
      for (let j = 0; j < frequency.length; j++) if (match.mask & (1 << j)) frequency[j]++;
      hits.push({ doc, text, line: i + 1, ...match });
    }
  }
  const weights = frequency.map(count => 1 + Math.log((hits.length + 1) / (count + 1)));
  const score = mask => weights.reduce((sum, weight, j) => mask & (1 << j) ? sum + weight : sum, 0);
  for (const hit of hits) {
    hit.score = score(hit.mask);
    hit.tie = score(hit.repeated);
  }
  return hits.sort((a, b) => b.distinct - a.distinct || b.score - a.score
    || b.tie - a.tie || b.occurrences - a.occurrences)
    .slice(0, 6).map(({ doc, line, text }) =>
      ({ path: doc.path, status: doc.status, via: doc.via, digest: 'sha256:' + doc.hash, line, text }));
}

// For comparison, interleave originals so a long report cannot crowd out its peers.
function passages(sources, terms, gaps) {
  const groups = sources.map(doc => {
    const lines = doc.text.split(/\r?\n/u);
    const ranked = [];
    // Keep a hit for a less frequent term even in a long document about
    // another term. Otherwise introductory headings can bury the incident.
    const frequency = terms.map(() => 0);
    for (let i = 0; i < lines.length; i++) {
      const lower = lines[i].normalize('NFKC').toLowerCase();
      let mask = 0;
      for (let j = 0; j < terms.length; j++) {
        if (lower.includes(terms[j])) { frequency[j]++; mask |= 1 << j; }
      }
      if (mask) ranked.push({ mask, i });
    }
    if (!ranked.length) ranked.push({ mask: 0, i: 0 });
    for (const row of ranked) row.score = frequency.reduce((n, count, j) =>
      row.mask & (1 << j) ? n + 1 + 1 / count : n, 0);
    ranked.sort((a, b) => b.score - a.score);
    if (ranked.length > 6) gaps.add('passage_limit');
    return ranked.slice(0, 6).map(({ score, i }) => {
      const line = lines[i];
      if (line.length > 4096) { gaps.add('line_too_long'); return null; }
      return { score, path: doc.path, status: doc.status, via: doc.via, digest: 'sha256:' + doc.hash,
        line: i + 1, text: line };
    }).filter(Boolean);
  });
  const result = [];
  for (let i = 0; i < 6; i++) result.push(...groups.map(group => group[i]).filter(Boolean).sort((a, b) => b.score - a.score));
  return result.map(({ score, ...entry }) => entry);
}

export function inspectUrReviewContext(root, input, { readContract, checkpoint, now = Date.now } = {}) {
  const query = parseReviewSelector(input.review);
  if (!query) return unavailable('invalid_review_selector');
  const blind = query.mode === 'rules';
  const matcher = blind ? ruleMatcher(query.terms) : null;
  const deadline = Date.now() + READ_LIMITS.timeout;
  let external;
  try {
    const { data, view } = captureControlScope(root, captured => {
      const run = readSelectedRun(captured.root, input.run_id);
      if (!run.valid || run.meta.lifecycle !== 'active' || run.meta.revision_id !== input.expected_revision_id)
        return null;
      const stat = captured.lstatSync(captured.root, { bigint: true });
      const scope = [captured.root, String(stat.dev), String(stat.ino), String(stat.mode), query.mode];
      external ??= reviewDocuments(captured.root, deadline, checkpoint);
      const gaps = new Set();
      const entries = blind
        ? rulePassages(ruleSources(captured, external, readContract, matcher), matcher)
        : passages(comparisonSources(captured, external, query, gaps, scope), query.terms, gaps);
      if (Date.now() > deadline) fail('timeout');
      return { entries, gaps: [...gaps], scope };
    }, { checkpoint, limits: { files: 256, file: 2 * 1024 ** 2, total: 16 * 1024 ** 2 } });
    if (!data) return unavailable('review_binding_changed');
    external.revalidate();
    view.revalidate(deadline);
    if (blind) return { ...limited(), passages: data.entries };
    const time = now();
    const expires = query.proof ? query.expires : time + TTL;
    const generation = digest(JSON.stringify([data.scope, input.run_id, input.expected_revision_id, query.query,
      view.digest, external.generation(), data.entries, data.gaps, expires]));
    const proof = index => digest(generation + ':' + index);
    const index = query.proof ? query.index : 0;
    if (query.proof && (expires <= time || expires > time + TTL || query.proof !== proof(index)
      || index >= data.entries.length || index % PAGE)) return unavailable('review_selection_stale');
    const next = index + PAGE;
    const result = { available: true, coverage: 'partial', authorizes: false, gaps: data.gaps,
      passages: data.entries.slice(index, next), next_review: next < data.entries.length
        ? 'open:' + expires + ':' + next + ':' + proof(next) + ' ' + query.query : null };
    if (!data.entries.length) result.gaps.push('no_verified_match');
    return result;
  } catch (error) {
    if (blind) return limited();
    return unavailable(['resource_denied', 'source_changed', 'resource_limit', 'timeout'].includes(error.code)
      ? error.code : 'review_source_unavailable');
  }
}
