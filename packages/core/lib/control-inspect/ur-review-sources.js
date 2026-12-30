import { createHash } from 'node:crypto';
import { posix, join } from 'node:path';
import { graphNodesById } from './graph-nodes.js';
import { reviewDocumentPath } from '../control-read/review-documents.js';
import { readSelectedRun, runFolderEntries } from '../control-state/run-state-reader.js';
import { parseControlState } from '../control-state/run-state-parser.js';
import { PLANNED_ROOT, parsePlannedUr } from '../control-state/planned-entry.js';
import { RUN_ID_PATTERN } from '../control-state/run-identity.js';

export const digest = value => createHash('sha256').update(value).digest('hex');
export const REGISTRY = '.agdf/control/SOT_REGISTRY.md';
const GRAPH = '.agdf/control/CONTEXT_GRAPH.md';
const RUN_DOCUMENT = /^\.agdf\/control\/runs\/([a-z0-9._-]+)\/documents\/([A-Z][A-Z0-9_]*\.md)$/u;
const normalize = text => text.normalize('NFKC').toLowerCase();
export function relevance(text, terms) {
  const lower = normalize(text);
  return terms.reduce((n, term) => n + Number(lower.includes(term)), 0);
}

// A small LRU of link offsets only. A hit never skips a source read, authority
// check or digest. Do not retain prompts, passages, reviewer answers or URLs.
const offsets = new Map();
function links(source, scope, gaps) {
  const key = digest(JSON.stringify([scope, source.path, source.hash]));
  let spans = offsets.get(key);
  if (!spans) {
    spans = [];
    for (const match of source.text.matchAll(/\]\(<?([^\s<>()]{1,640})>?\)/gu)) {
      if (spans.length === 65) break;
      spans.push([match.index + (match[0][2] === '<' ? 3 : 2), match[1].length]);
    }
    if (offsets.size >= 128) offsets.delete(offsets.keys().next().value);
  }
  offsets.delete(key);
  offsets.set(key, spans);
  if (spans.length > 64) gaps.add('link_limit');
  return spans.slice(0, 64).map(([start, length]) => source.text.slice(start, start + length));
}

function resolveLink(from, raw, gaps) {
  const value = raw.split('#')[0];
  if (!value) return null;
  // A permalink can locate a registered local report. The commit behind the URL
  // has NOT been verified. Never fetch it or label the local file as that version.
  const pinned = /^https:\/\/github\.com\/[^/]+\/[^/]+\/blob\/[a-f0-9]{40}\/(.+)$/u.exec(value);
  if (pinned) {
    gaps.add('pinned_version_unverified');
    return RUN_DOCUMENT.test(pinned[1]) ? pinned[1] : null;
  }
  if (/^(?:\/|[a-z]+:)|[\\%?]/iu.test(value)) return null;
  const path = posix.join(posix.dirname(from), value);
  if (RUN_DOCUMENT.test(path) || reviewDocumentPath(path)) return path;
  if (path !== GRAPH && path !== REGISTRY) gaps.add('unsupported_reference');
  return null;
}

function source(path, bytes, status, via) {
  const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  return { path, text, hash: digest(bytes), status, via };
}

function registered(view, path, via, gaps) {
  const [, id] = RUN_DOCUMENT.exec(path);
  const run = readSelectedRun(view.root, id);
  if (!run.valid) { gaps.add('run_unavailable'); return null; }
  const state = parseControlState(run.content);
  const rows = [...state.artefacts.values()].filter(item => item.path === path);
  if (rows.length !== 1 || state.artefact_row_duplicates.length) { gaps.add('registration_unconfirmed'); return null; }
  const bytes = control(view, path);
  if (!bytes) { gaps.add('missing_original'); return null; }
  // Registration is evidence of location, not proof of effective approval.
  const status = ['approved', 'done', 'draft', 'superseded'].includes(rows[0].status) ? rows[0].status : 'unconfirmed';
  return source(path, bytes, 'run_record_' + status, via);
}

function control(view, path) {
  const file = join(view.root, path);
  if (!view.existsSync(file)) return null;
  if (view.lstatSync(file, { bigint: true }).nlink !== 1n) throw Error('unsafe_source');
  return view.readFileSync(file);
}

function primaryRows(text) {
  return text.split(/\r?\n/u).filter(line => /^\|[^|]+\|[^|]+\|\s*active\s*\|/iu.test(line));
}

// The blind surface is deliberately narrow. Only original, registered AGDF
// contracts identical to the trusted runtime can qualify. The coordinator must
// additionally establish pre-proposal provenance before forwarding any line.
export function ruleSources(view, external, readContract, matcher) {
  const registry = control(view, REGISTRY);
  if (!registry) return [];
  const rows = primaryRows(registry.toString('utf8'));
  const found = [];
  for (const name of ['gate-transition', 'quality', 'modes', 'context-graph']) {
    const path = 'plugins/agdf/meta/contracts/' + name + '.md';
    if (!rows.some(row => /(?:^|[\s|(])(?:\.\.\/\.\.\/)?plugins\/agdf\/meta\/contracts\/(?:[\s|);]|$)/u.test(row)
      || row.split('|')[2].includes(path))) continue;
    const runtime = readContract(name);
    if (!runtime.ok || !matcher.includes(runtime.content)) continue;
    const entry = external.read(path);
    if (entry && digest(runtime.content) === entry.digest)
      found.push(source(path, entry.bytes, 'registered_contract', [REGISTRY]));
  }
  return found;
}

function discoverRuns(view, terms, gaps) {
  const result = [];
  const ids = runFolderEntries(view.root);
  const selected = ids.filter(id => terms.includes(id));
  // An exact ID is a direct dependency, never a request to parse all Run states.
  if (selected.length) return selected.flatMap(id => {
    const run = readSelectedRun(view.root, id);
    if (!run.valid) { gaps.add('run_unavailable'); return []; }
    const rows = [...parseControlState(run.content).artefacts.values()].filter(r => RUN_DOCUMENT.exec(r.path)?.[1] === id);
    const matches = rows.filter(r => relevance(posix.basename(r.path), terms));
    return (matches.length ? matches : rows).map(r => ({ path: r.path, via: [id], score: 1 }));
  });
  if (ids.length > 128) gaps.add('inventory_limit');
  for (const id of ids.slice(0, 128)) {
    if (!RUN_ID_PATTERN.test(id)) { gaps.add('invalid_run'); continue; }
    const run = readSelectedRun(view.root, id);
    if (!run.valid) { gaps.add('run_unavailable'); continue; }
    const state = parseControlState(run.content);
    const refs = JSON.stringify([state.context_graph, state.source_scope, state.memory]);
    const score = relevance(id + ' ' + refs, terms);
    if (!score) continue;
    for (const row of state.artefacts.values()) {
      if (RUN_DOCUMENT.exec(row.path)?.[1] !== id) continue;
      result.push({ path: row.path, via: [id], score: score + relevance(row.path, terms) });
    }
  }
  return result;
}

function discoverPlans(view, terms, gaps) {
  const dir = join(view.root, PLANNED_ROOT);
  if (!view.existsSync(dir)) return [];
  const names = view.readdirSync(dir);
  const plans = [];
  if (names.length > 64) gaps.add('inventory_limit');
  for (const id of names.slice(0, 64)) {
    if (id === '.gitkeep') continue;
    if (!RUN_ID_PATTERN.test(id)) { gaps.add('invalid_plan'); continue; }
    const path = PLANNED_ROOT + '/' + id + '/UR.md';
    const bytes = control(view, path);
    if (!bytes || ['MUTATION_PENDING.json', 'HANDOFF_PENDING.json'].some(file => view.existsSync(join(dir, id, file)))) {
      gaps.add('plan_unavailable'); continue;
    }
    let entry;
    try { entry = parsePlannedUr(bytes.toString('utf8'), id); }
    catch { gaps.add('invalid_plan'); continue; }
    if (relevance(id + ' ' + entry.content, terms))
      plans.push(source(path, bytes, 'proposal', [id]));
  }
  return plans;
}

export function comparisonSources(view, external, query, gaps, scope) {
  const { mode, terms } = query;
  if (mode === 'plans') return discoverPlans(view, terms, gaps);
  const sources = [], seen = new Set(), queue = [];
  const enqueue = (path, via, score) => {
    if (!path || seen.has(path) || queue.some(item => item.path === path)) return;
    if (queue.length >= 128) { gaps.add('link_limit'); return; }
    queue.push({ path, via, score: score + 2 * relevance(path, terms) });
  };
  if (mode === 'runs') {
    queue.push(...discoverRuns(view, terms, gaps));
  } else {
    const registry = control(view, REGISTRY);
    if (!registry) gaps.add('registry_missing');
    else for (const row of primaryRows(registry.toString('utf8'))) {
      const field = row.split('|')[2];
      const score = relevance(row, terms);
      for (const match of field.matchAll(/(?:^|[\s(;])(?:\.\.\/\.\.\/)?([a-z0-9_./-]+\.md)(?=[#\s;)]|$)/giu)) {
        const path = match[1];
        if (reviewDocumentPath(path) && (score || relevance(path, terms))) enqueue(path, [REGISTRY], 10 + score);
      }
    }
    const graph = control(view, GRAPH);
    if (!graph) gaps.add('graph_missing');
    else {
      const nodesById = graphNodesById(graph.toString('utf8'));
      const exact = terms.filter(term => term.startsWith('cg-'));
      if (exact.some(term => !nodesById.has(term.toUpperCase()))) gaps.add('missing_node');
      for (const [id, nodes] of nodesById) {
        if (exact.length && !exact.includes(id.toLowerCase())) continue;
        if (nodes.length !== 1) { gaps.add('duplicate_node'); continue; }
        const text = nodes[0], score = relevance(text, terms);
        if (!score) continue;
        const node = { text, path: GRAPH, hash: digest(text) };
        const candidates = links(node, scope, gaps).map(raw => resolveLink(GRAPH, raw, gaps)).filter(Boolean);
        for (const match of text.matchAll(/(?:^|[\s;])((?:docs|plugins)\/[a-z0-9_./-]+\.md)(?=[\s;]|$)/giu))
          if (reviewDocumentPath(match[1])) candidates.push(match[1]);
        // A topic narrows an explicitly selected node to matching routes. A
        // subsequent query by node ID alone expands the other permitted routes.
        const matched = candidates.filter(path => relevance(path, terms));
        const routes = matched.length && terms.length > exact.length ? matched : candidates;
        if (new Set(routes).size < new Set(candidates).size) gaps.add('other_routes_available');
        for (const path of routes) enqueue(path, [id], score);
      }
    }
  }
  while (queue.length && seen.size < 24) {
    queue.sort((a, b) => b.score - a.score);
    const { path, via, score } = queue.shift();
    if (seen.has(path)) continue;
    seen.add(path);
    if (RUN_DOCUMENT.test(path)) {
      const doc = registered(view, path, via, gaps);
      if (doc) sources.push(doc);
      continue;
    }
    const entry = external.read(path);
    if (!entry) { gaps.add('missing_original'); continue; }
    const doc = source(path, entry.bytes, via[0] === REGISTRY ? 'registered_source' : 'linked_observation', via);
    sources.push(doc);
    if (via.length >= 4) { gaps.add('depth_limit'); continue; }
    // Do not crawl a handbook's navigation. Prefer a title or a linked
    // dependency matching the reviewer's topic. Explicit Run links always win.
    if (!path.startsWith('docs/')) continue;
    const outgoing = links(doc, scope, gaps).map(raw => resolveLink(path, raw, gaps)).filter(Boolean);
    const matches = outgoing.filter(p => RUN_DOCUMENT.test(p) || relevance(posix.basename(p), terms));
    const selected = matches.length ? matches : outgoing.filter(p => posix.dirname(p) === posix.dirname(path));
    if (selected.length < outgoing.length) gaps.add('other_routes_available');
    for (const target of selected) enqueue(target, [...via, path], score - 1);
  }
  if (queue.length) gaps.add('source_limit');
  return sources;
}
