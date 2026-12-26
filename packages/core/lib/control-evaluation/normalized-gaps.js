import { readRuntimeContract } from '../resources/contracts.js';
import { cleanStatusCell } from './shared.js';
import { extractField } from './verified-change.js';
import { reportLines } from './report-decision.js';
// Consume the sole normative route table rather than introduce a second type-to-route map.
export function declaredRoutes() {
  const contract = readRuntimeContract('quality');
  if (!contract.ok) return new Map();
  const text = contract.content;
  const body = text.split('## Normalized Review Gaps')[1]?.split(/^## /mu)[0] ?? '';
  const routes = new Map();
  for (const line of body.split('\n')) {
    const row = line.match(/^\|\s*`([a-z_]+)`\s*\|[^|]*\|(.+)\|\s*$/u);
    if (!row) continue;
    const targets = [...row[2].matchAll(/`([^`]+)`/gu)].flatMap(m => m[1].split('|').map(v => v.trim()));
    routes.set(row[1], targets);
  }
  return routes;
}

export const NORMALIZED_GAP_COLUMNS = Object.freeze(['finding_id', 'gap_type', 'routing_target', 'gap_status', 'evidence', 'required_next_step']);
const PLACEHOLDER = /^(?:none|tbd|todo|<)/iu, ACTION_PLACEHOLDER = /^(?:tbd|todo|<)/iu;

// Field-level form of the contract rules, each with a stable rule id; an empty list is a valid row.
export function normalizedGapProblems(row, routes = declaredRoutes()) {
  if (row.length !== NORMALIZED_GAP_COLUMNS.length) return [{ field: 'row', expected: `the columns ${NORMALIZED_GAP_COLUMNS.join(' | ')}`, rule: 'row_cells' }];
  const [id, gap, target, status, evidence, action] = row, problems = [];
  // Resolved rows retain their classification and concrete resolution evidence, but do not
  // route new corrective work: action and assessment obligations apply to open findings.
  const open = status === 'open';
  const add = (field, expected, rule = field) => problems.push({ field, expected, rule });
  if (routes.size !== 6) add('gap_type', 'the Normalized Review Gaps contract to be readable', 'contract');
  if (!id || id.length > 128) add('finding_id', 'a stable id of at most 128 characters');
  if (!routes.has(gap)) add('gap_type', `one of ${[...routes.keys()].join(', ')}`);
  else if (!routes.get(gap).includes(target)) add('routing_target', `one of ${routes.get(gap).join(', ')} for ${gap}`);
  if (!['open', 'resolved'].includes(status)) add('gap_status', 'open or resolved');
  if (!evidence || evidence.length > 4096 || PLACEHOLDER.test(evidence)) add('evidence', 'concrete source, test, observation or missing proof, not none, tbd, todo or a placeholder');
  if (!action || action.length > 2048 || ACTION_PLACEHOLDER.test(action) || open && /^none(?:\b|$)/iu.test(action)) add('required_next_step', 'exactly one executable action for an open finding (a resolved finding may state none), not tbd, todo or a placeholder');
  // A critical resolution uses a compact reference to the same required assessment.
  const intentReference = status === 'resolved' && /^critical:\s/u.test(evidence)
    && /\seffects=changed-user-(?:intent|scope)#[^\s|]+(?:\s|$)/u.test(evidence);
  if (gap === 'requirements_gap' && target === 'UR' && !intentReference && !/changed (?:user )?(?:intent|scope)/iu.test(evidence)) add('evidence', 'evidence of changed user intent or scope for a requirements_gap routed to UR', 'requirements_gap_ur');
  if (open && gap === 'emergent_risk' && !/earliest[- ]owner assessment/iu.test(evidence)) add('evidence', 'an explicit earliest-owner assessment for an open emergent_risk', 'emergent_risk_assessment');
  return problems;
}

export function validNormalizedGap(row, routes = declaredRoutes()) {
  return normalizedGapProblems(row, routes).length === 0;
}

// Table entries in document order; the scan stops at the first malformed header or row, so
// consumers that stop at the first problem keep their order of findings.
export function readNormalizedFindings(content) {
  const entries = [];
  let active = false, header = false;
  for (const line of String(content ?? '').split('\n')) {
    if (!line.trim().startsWith('|')) { active = false; continue; }
    if (/^\|(?:\s*:?-+:?\s*\|)+\s*$/u.test(line.trim())) continue;
    const row = line.trim().replace(/^\||\|$/gu, '').split('|').map(cleanStatusCell);
    if (row.includes('finding_id') || row.filter(cell => NORMALIZED_GAP_COLUMNS.includes(cell)).length > 1) {
      if (row.join('|') !== NORMALIZED_GAP_COLUMNS.join('|')) { entries.push({ kind: 'malformed_header', row }); break; }
      active = true; header = true; continue;
    }
    if (!active) continue;
    if (row.length !== NORMALIZED_GAP_COLUMNS.length) { entries.push({ kind: 'malformed_row', row }); break; }
    entries.push({ kind: 'row', row });
  }
  return { header, entries };
}

// Per-source rules that closeout and the QA follow-up apply (inspectQaReports), as a full list
// of diagnostics so a writer can refuse a review or QA report before anything depends on it.
export function reviewFindingDiagnostics(review, content, { decision, routes = declaredRoutes() } = {}) {
  const diagnostics = [], ids = new Set();
  const add = (finding_id, field, expected, rule) => diagnostics.push({ review, finding_id, field, expected, rule });
  const scan = readNormalizedFindings(content);
  for (const entry of scan.entries) {
    if (entry.kind === 'malformed_header') add(null, 'table', `the header | ${NORMALIZED_GAP_COLUMNS.join(' | ')} |`, 'table_header');
    else if (entry.kind === 'malformed_row') add(entry.row[0] || null, 'row', `${NORMALIZED_GAP_COLUMNS.length} cells per finding row`, 'row_cells');
    else {
      const id = entry.row[0];
      if (ids.has(id)) add(id, 'finding_id', 'a finding id used only once', 'duplicate_id');
      ids.add(id);
      for (const problem of normalizedGapProblems(entry.row, routes)) add(id || null, problem.field, problem.expected, problem.rule);
    }
  }
  const stated = ['revise', 'block'].includes(decision) || review === 'QA' && decision && decision !== 'pass' ? decision : extractField(content, 'decision');
  if ((!scan.header || !ids.size) && ['revise', 'block'].includes(stated)) {
    add(null, 'table', `a normalized findings table with at least one finding for a ${stated} decision`, 'findings_missing');
  }
  return diagnostics;
}

const missingValue = /^(?:[-.?]+|none|null|unknown|n\/a|tbd|todo|pending|placeholder|<.*>)$/iu;
const commonFields = ['authors', 'agent', 'assignment', 'checked', 'result', 'effects'];
const preventiveFields = [...commonFields, 'criterion', 'scenario', 'candidate'];
const correctiveFields = [...commonFields, 'fix', 'reproduction'];

// References are opaque. Authenticity, risk classification and scope remain review decisions.
function checkVerification(text, preventive, rows, add) {
  const required = preventive ? preventiveFields : correctiveFields;
  const fields = new Map();
  for (const token of text.trim().split(/\s+/u)) {
    const pair = /^([a-z]+)=([^=|<>`\x00-\x1f]+)$/u.exec(token);
    if (!pair || !(required.includes(pair[1]) || preventive && pair[1] === 'gap')) {
      add('evidence', 'one known key=value per token', 'verification_token');
      return;
    }
    const [, key, value] = pair;
    if (fields.has(key) || key !== 'result' && missingValue.test(value)) {
      add(key, 'a single concrete reference', 'verification_value');
      return;
    }
    fields.set(key, value);
  }
  const missing = required.find(key => !fields.has(key));
  if (missing) return add(missing, 'a concrete reference', 'verification_missing');
  const authors = fields.get('authors').split(','), agent = fields.get('agent');
  if (authors.some(id => !id || missingValue.test(id)) || new Set(authors).size !== authors.length) {
    add('authors', 'distinct change and proof contributor IDs', 'verification_authors');
  }
  if (agent.includes(',') || authors.includes(agent)) add('agent', 'one execution distinct from every contributor', 'verification_independence');
  const source = preventive ? 'candidate' : 'fix';
  if (fields.get(source) !== fields.get('checked')) add('checked', 'the same source as ' + source, 'verification_source');
  const result = fields.get('result');
  if (preventive && ['fail', 'pending'].includes(result)) {
    if (rows.get(fields.get('gap'))?.[3] !== 'open') add('gap', 'the ID of an open finding', 'verification_gap');
  } else if (result !== 'pass' || fields.has('gap')) {
    add('result', 'pass without a gap or a preventive fail/pending with an open gap', 'verification_result');
  }
  if (preventive) return JSON.stringify([fields.get('criterion'), fields.get('scenario')]);
}

// Only a fresh Code Review write has a predecessor. Never reinterpret sealed history
// or apply this submission format to references read by QA and closeout.
export function codeReviewSubmissionDiagnostics(content, decision, prior) {
  const problems = reviewFindingDiagnostics('CR', content, { decision });
  if (problems.length) return problems;
  const report = id => (field, expected, rule) => {
    problems.push({ review: 'CR', finding_id: id, field, expected, rule });
  };
  // Only authored rows can close findings. Legacy consumers still read raw
  // tables, so refuse ambiguous submissions rather than publish two readings.
  const lines = [...reportLines(content.replace(/\r\n?/gu, '\n'))];
  const authored = readNormalizedFindings(lines.map(({ line }) =>
    line && !/^(?: {4}| {0,3}\t)/u.test(line) ? line : '').join('\n'));
  const raw = readNormalizedFindings(content);
  if (JSON.stringify(authored.entries) !== JSON.stringify(raw.entries)) {
    report(null)('table', 'finding rows outside code examples and hidden markup', 'finding_context');
    return problems;
  }
  const rows = new Map(authored.entries.map(({ row }) => [row[0], row]));
  const previous = new Map();
  if (prior !== null) {
    const scan = readNormalizedFindings(prior);
    if (typeof prior !== 'string' || !prior.trim() || scan.entries.some(entry =>
      entry.kind !== 'row' || !entry.row[0] || !['open', 'resolved'].includes(entry.row[3]))) {
      report(null)('table', 'a readable registered Code Review', 'prior_review_unavailable');
      return problems;
    }
    for (const { row } of scan.entries) {
      const [id, gap, target, status] = row, next = rows.get(id);
      if (previous.has(id)) report(id)('finding_id', 'a unique registered finding', 'prior_duplicate');
      previous.set(id, row);
      if (!next && status === 'open') report(id)('finding_id', 'retain the open finding or show its resolution', 'prior_missing');
      if (next && next[1] !== gap) report(id)('gap_type', 'the registered finding type', 'prior_classification');
      if (next && next[2] !== target) report(id)('routing_target', 'the registered route', 'prior_classification');
    }
  }
  for (const [id, row] of rows) {
    const add = report(id), evidence = row[4];
    if (row[3] === 'open') {
      if (decision === 'pass') add('gap_status', 'revise or block while a finding remains open', 'open_on_pass');
      continue;
    }
    if (previous.get(id)?.every((cell, index) => cell === row[index])) continue;
    if (/^critical:\s/u.test(evidence)) checkVerification(evidence.slice(9), false, rows, add);
    else if (!/^limited:\s+\S/u.test(evidence) || PLACEHOLDER.test(evidence.slice(8).trim()) || missingValue.test(evidence.slice(8).trim())) {
      add('evidence', 'limited: impact reason and check, or critical: verification fields', 'resolution_evidence');
    }
  }
  const claims = new Set();
  let inEvidence = false;
  for (const { line, level, name } of lines) {
    if (level && level <= 2) inEvidence = level === 2 && /^(?:\d+\.\s+)?Evidence$/iu.test(name);
    // Detect list and task-list declarations too. Only the canonical column-one
    // form below is accepted, so a malformed failed claim cannot disappear.
    if (!/^\s*(?:(?:[-+*]|\d+[.)])\s+(?:\[[ x]\]\s+)?)*preventive\s*:/iu.test(line ?? '')) continue;
    if (!inEvidence || !/^preventive:\s/u.test(line)) {
      report(null)('evidence', 'a preventive: line under ## Evidence', 'verification_section');
      continue;
    }
    const claim = checkVerification(line.slice(11), true, rows, report(null));
    if (claim && claims.has(claim)) report(null)('scenario', 'one result per criterion and scenario', 'verification_duplicate');
    if (claim) claims.add(claim);
  }
  return problems;
}

// The content with the required_next_step cell of the named findings blanked: exactly the cell
// a correction at OR may change (run-operation-proof.js). Invisible trailing whitespace of lines
// and of the file is not content.
export function maskFindingCells(content, ids) {
  let active = false;
  return String(content ?? '').replace(/\r\n?/gu, '\n').trimEnd().split('\n').map(rawLine => {
    const line = rawLine.trimEnd();
    if (!line.trim().startsWith('|')) { active = false; return line; }
    if (/^\|(?:\s*:?-+:?\s*\|)+\s*$/u.test(line.trim())) return line;
    const row = line.trim().replace(/^\||\|$/gu, '').split('|').map(cleanStatusCell);
    if (row.includes('finding_id') || row.filter(cell => NORMALIZED_GAP_COLUMNS.includes(cell)).length > 1) {
      active = row.join('|') === NORMALIZED_GAP_COLUMNS.join('|');
      return line;
    }
    return active && row.length === NORMALIZED_GAP_COLUMNS.length && ids.has(row[0]) ? `| ${row.slice(0, 5).join(' | ')} | * |` : line;
  }).join('\n');}
