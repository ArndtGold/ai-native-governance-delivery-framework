import { runEvidencePath } from './run-identity.js';
import { runDocumentPath, runHistoryPath } from './run-identity.js';
import { resolutionRecord, resolutionRecordVersion } from './input-resolution.js';
import { TextDecoder } from "node:util";
import { canonicalJson, digest, DIGEST_PATTERN, exactObject, COOPERATIVE_ASSURANCE } from "./approval-command-contract.js";
import { REVISION_ID_PATTERN, RUN_ID_PATTERN } from "./run-identity.js";
import { isSafeControlRelativePath } from "./contained-file.js";
import { parseControlState } from "./run-state-document.js";
import { APPROVAL_GATES } from "./run-identity.js";
import { evidenceApplicability } from './evidence-bindings.js';
import { REVISION_STATEMENT_FIELDS, REVISION_QUALITY_FIELDS, REVISION_IMPACT_FIELDS, REVISION_UPSTREAM_FIELDS, REVISION_ANALYSIS_FIELDS } from './recording-formats.js';

export const SOURCE_REVISION_VERSION = '4';
export const SOURCE_GATES = Object.freeze(["UR", "PRD", "SD", "TP"]);
export const sourceRevisionConfirmation = ({ runId, revisionId, operationId, sourceGate, previewDigest }) =>
  `Apply source revision: ${runId} ${revisionId} ${operationId} ${sourceGate} ${previewDigest}`;
const uuid = value => typeof value === "string" && REVISION_ID_PATTERN.test(value);
const hashes = value => typeof value === "string" && DIGEST_PATTERN.test(value);
const fields = ["schema_version", "operation_id", "target_id", "run_id", "source_gate", "request_digest", "preview_digest", "previous_revision_id", "resulting_revision_id", "revision", "invalidated_bindings", "analyses", "retained_sources", "archive", "reason"];
export const sourceRevisionDigest = value => digest(`agdf-source-revision/1\0${canonicalJson(value)}`);
export const revisionHistoryPrefix = (runId, operationId) => `${runHistoryPath(runId, `revisions/${operationId}`)}/`;

// One inventory for live preview and immutable archive validation. No inferred
// association can preserve fulfillment; the original writer owns consumed sources.
export function sourceRevisionQualityFacts(state, readArtefact) {
  const applicability = evidenceApplicability(state, readArtefact);
  if (!applicability.valid) throw Error('AGDF_EVIDENCE_BINDINGS_INVALID');
  const facts = [];
  for (const [type, record] of state.artefacts) {
    if (SOURCE_GATES.includes(type) || !record.path) continue;
    const text = readArtefact(record.path);
    if (typeof text !== 'string') throw Error('AGDF_REVISION_QUALITY_UNAVAILABLE');
    const binding = applicability.by_step.get(type === 'QA_REPORT' ? 'QA' : type)
      ?? applicability.current.find(row => row.report.path === record.path);
    const matched = binding?.report.path === record.path && binding.report.digest === digest(text.replace(/\r\n?/gu, '\n').replace(/^\uFEFF/u, ''));
    facts.push({ record: { type, path: record.path, digest: digest(text.replace(/\r\n?/gu, '\n').replace(/^\uFEFF/u, '')), status: record.status },
      record_digest: digest(canonicalJson(record)), operation_id: matched ? binding.operation_id : null,
      source_set_digest: matched ? binding.source_set_digest : null, sources: matched ? binding.sources : [],
      association: matched ? binding.applicability : 'applicability_unknown' });
  }
  for (const record of state.evidence_refs ?? []) {
    const path = String(record.source).replace(/^`|`$/gu, '');
    const binding = applicability.current.find(row => row.report.path === path);
    const text = isSafeControlRelativePath(path) ? readArtefact(path) : undefined;
    facts.push({ record: { type: 'evidence', path: typeof text === 'string' ? path : '', digest: typeof text === 'string' ? digest(text.replace(/\r\n?/gu, '\n').replace(/^\uFEFF/u, '')) : null, status: 'documented' },
      record_digest: digest(canonicalJson(record)), operation_id: binding?.operation_id ?? null,
      source_set_digest: binding?.source_set_digest ?? null, sources: binding?.sources ?? [],
      association: binding ? 'current' : 'applicability_unknown' });
  }
  return facts;
}

export const validExpandedRevisionProof = (...args) => revisionProofProblems(...args).length === 0;

// The same rules as a list of named violations, so a rejected proposal can be
// corrected deliberately instead of by trial. Later checks rely on the structure
// confirmed by earlier ones, so each block stops at its own violations.
export function revisionProofProblems(proposal, state, readArtefact, phase) {
  const changed = proposal.changed_statements, affected = SOURCE_GATES.slice(SOURCE_GATES.indexOf(proposal.source_gate));
  const nonempty = value => typeof value === 'string' && value.trim() && value.length <= 4096;
  const assessmentProof = proposal.impact_assessment, index = SOURCE_GATES.indexOf(proposal.source_gate);
  const analyticalTypes = ['Brownfield Review', 'UX Intent Definition'].filter(type => state.artefacts.get(type)?.path);
  if (!exactObject(assessmentProof, REVISION_IMPACT_FIELDS) || !nonempty(assessmentProof.reviewer)
    || assessmentProof.earliest_source !== proposal.source_gate || !nonempty(assessmentProof.implementation_evidence)
    || !Array.isArray(assessmentProof.unresolved) || assessmentProof.unresolved.length
    || !Array.isArray(assessmentProof.upstream) || assessmentProof.upstream.length !== index
    || !assessmentProof.upstream.every((row, i) => exactObject(row, REVISION_UPSTREAM_FIELDS) && nonempty(row.rationale)
      && canonicalJson({type:row.type,path:row.path,digest:row.digest}) === canonicalJson(proposal.sources[i]))
    || !Array.isArray(assessmentProof.analyses) || assessmentProof.analyses.length !== analyticalTypes.length
    || !assessmentProof.analyses.every((row, i) => exactObject(row, REVISION_ANALYSIS_FIELDS) && row.type === analyticalTypes[i]
      && row.path === state.artefacts.get(row.type).path && hashes(row.digest) && nonempty(row.reason)
      && ['retain', 'reassess'].includes(row.disposition) && (proposal.source_gate !== 'UR' || row.disposition === 'reassess')))
    return ['impact_assessment is invalid'];
  const statementProblem = (row, i) => {
    if (!exactObject(row, REVISION_STATEMENT_FIELDS)) return `changed_statements[${i}] fields must be exactly ${REVISION_STATEMENT_FIELDS.join(', ')}`;
    if (!affected.includes(row.type)) return `changed_statements[${i}].type must be one of ${affected.join(', ')}`;
    if (!proposal.sources.some(source => source.type === row.type && source.path === row.path && source.digest === row.digest))
      return `changed_statements[${i}] path and digest must equal its entry in sources`;
    if (![row.statement, row.intended_change, row.reason].every(nonempty)) return `changed_statements[${i}] statement, intended_change and reason must be nonempty text`;
    if (!String(readArtefact(row.path)).replace(/\r\n?/gu, '\n').includes(row.statement))
      return `changed_statements[${i}].statement must be an exact excerpt of ${row.path}`;
    return null;
  };
  const changeProblems = [
    ...(proposal.policy_version === 2 ? [] : ['policy_version must be 2']),
    ...(proposal.initiating_phase === phase ? [] : [`initiating_phase must be "${phase}"`]),
    ...(Array.isArray(changed) && changed.length ? changed.map(statementProblem).filter(Boolean) : ['changed_statements must be a nonempty list']),
    ...(Array.isArray(changed) && changed.some(row => row?.type === proposal.source_gate) ? [] : [`changed_statements must include a ${proposal.source_gate} statement`]),
  ];
  if (changeProblems.length) return changeProblems;
  const facts = sourceRevisionQualityFacts(state, readArtefact), assessment = proposal.quality_assessment;
  if (!Array.isArray(assessment) || !assessment.length || assessment.length !== facts.length)
    return [`quality_assessment must contain exactly ${facts.length} rows, one per quality record in order`];
  return assessment.map((row, i) => {
    if (!exactObject(row, REVISION_QUALITY_FIELDS) || !['retain', 'reassess'].includes(row.disposition) || !nonempty(row.reason))
      return `quality_assessment[${i}] needs exactly ${REVISION_QUALITY_FIELDS.join(', ')} with disposition retain or reassess and a nonempty reason`;
    const { disposition, reason, ...proof } = row;
    if (canonicalJson(proof) !== canonicalJson(facts[i])) return `quality_assessment[${i}] must copy quality record ${canonicalJson(facts[i])} unchanged`;
    const analysis = proposal.impact_assessment.analyses.find(item => item.type === row.record.type);
    if (analysis && (analysis.disposition !== disposition || analysis.path !== row.record.path || analysis.digest !== row.record.digest))
      return `quality_assessment[${i}].disposition must equal the ${row.record.type} analysis disposition`;
    if (disposition === 'retain' && !(row.association === 'current' && !row.sources.some(source => affected.includes(source.type))
      && !(proposal.source_gate === 'UR' && analysis))) return `quality_assessment[${i}] must be reassess: its record is not current or depends on a changed source`;
    return null;
  }).filter(Boolean);
}

export function sourceRevisionImpact(proposal, activeBindings) {
  const index = SOURCE_GATES.indexOf(proposal.source_gate), affected = SOURCE_GATES.slice(index);
  return { source_gate: proposal.source_gate, retained: SOURCE_GATES.slice(0, index), superseded: affected,
    invalidated_bindings: activeBindings.filter(row => affected.includes(row.destination.type)
      || ['QA', 'QA_REPORT'].includes(row.destination.type)).map(row => row.binding_id),
    analyses: proposal.impact_assessment.analyses, invalidated_steps: [...new Set(['Brownfield Analysis', 'CD+Tests', 'CR', ...proposal.quality_assessment.filter(row => row.disposition === 'reassess' && row.record.type !== 'evidence').map(row => row.record.type)])],
    retained_work: "Code and test files are retained; fulfillment and evidence require the renewed TP.",
    next_gate: proposal.source_gate !== "UR" && proposal.impact_assessment.analyses.some(row => row.type === "Brownfield Review" && row.disposition === "reassess") ? "Brownfield Review" : proposal.source_gate,
    implementation_authority: false,
    policy_version: 2, initiating_phase: proposal.initiating_phase,
      changed_statements: proposal.changed_statements, quality_assessment: proposal.quality_assessment,
      invalidated_quality: proposal.quality_assessment.filter(row => row.disposition === 'reassess'),
      renewed_approvals: [...affected, 'QA', 'UAT'], pending_presentations: 'superseded by exact material-version guard' };
}

export function validSourceRevision(row) {
  row = resolutionRecord(row);
  if (!row) return false;
  const commandFields = ['command_digest', 'confirmation_digest', 'proposal_reference', 'producer', 'assurance'];
  const expandedFields = ['policy_version', 'initiating_phase', 'impact_digest', 'quality_digest'];
  const replacement = row.schema_version === '5' && row.replacement;
  if (replacement && (!exactObject(replacement, ['approval_id','presentation_id','presentation_digest','review_digest','source_digest','content_digest','document_version','binding_id','evidence'])
    || ![replacement.approval_id, replacement.presentation_id].every(uuid)
    || ![replacement.presentation_digest, replacement.review_digest, replacement.source_digest, replacement.content_digest].every(hashes)
    || !Number.isSafeInteger(replacement.document_version) || replacement.document_version < 1
    || (row.source_gate === 'UR' ? replacement.binding_id !== null : !uuid(replacement.binding_id))
    || !Array.isArray(replacement.evidence) || replacement.evidence.length > 2
    || !replacement.evidence.every(id => uuid(id)) || new Set([row.operation_id, replacement.approval_id, replacement.presentation_id, ...replacement.evidence]).size !== 3 + replacement.evidence.length)) return false;
  if (!exactObject(row, [...fields, ...commandFields, ...expandedFields, ...(replacement ? ['replacement'] : [])]) || (!replacement && row.schema_version !== SOURCE_REVISION_VERSION) || !uuid(row.operation_id)
      || !RUN_ID_PATTERN.test(row.run_id ?? "") || !SOURCE_GATES.includes(row.source_gate)
      || ![row.target_id, row.request_digest, row.preview_digest].every(hashes)
      || ![row.previous_revision_id, row.resulting_revision_id].every(uuid)
      || row.previous_revision_id === row.resulting_revision_id
      || !Number.isSafeInteger(row.revision) || row.revision < 2
      || typeof row.reason !== "string" || !row.reason.trim() || row.reason.length > 4096
      || !Array.isArray(row.invalidated_bindings) || !row.invalidated_bindings.every(uuid)
      || new Set(row.invalidated_bindings).size !== row.invalidated_bindings.length
      || !Array.isArray(row.analyses) || !row.analyses.every(item => exactObject(item, ["type", "disposition", "path", "digest", "reason"])
        && ["Brownfield Review", "UX Intent Definition"].includes(item.type)
        && ["retain", "reassess"].includes(item.disposition) && hashes(item.digest)
        && isSafeControlRelativePath(item.path) && item.path.startsWith(`${runDocumentPath(row.run_id, '')}/`)
        && typeof item.reason === "string" && item.reason.trim() && item.reason.length <= 4096)
      || new Set(row.analyses.map(item => item.type)).size !== row.analyses.length
      || !Array.isArray(row.retained_sources) || row.retained_sources.length !== SOURCE_GATES.indexOf(row.source_gate)
      || !row.retained_sources.every((item, i) => exactObject(item, ["type", "path", "digest", "rationale"])
        && item.type === SOURCE_GATES[i] && item.path === `${runDocumentPath(row.run_id, '')}/${item.type}.md`
        && hashes(item.digest) && typeof item.rationale === "string" && item.rationale.trim() && item.rationale.length <= 4096)
      || !exactObject(row.archive, ["path", "digest"]) || !hashes(row.archive.digest)
      || row.archive.path !== `${revisionHistoryPrefix(row.run_id, row.operation_id)}manifest.json`) return false;
  if ((![row.command_digest, row.confirmation_digest].every(hashes)
    || !exactObject(row.proposal_reference, ['path', 'digest']) || !hashes(row.proposal_reference.digest)
    || !isSafeControlRelativePath(row.proposal_reference.path) || !row.proposal_reference.path.startsWith(`${runHistoryPath(row.run_id, '')}/`) && !row.proposal_reference.path.startsWith(`${runEvidencePath(row.run_id, '')}/`)
    || !exactObject(row.producer, ['contract', 'package_version']) || row.producer.contract !== 'run-command/1' || typeof row.producer.package_version !== 'string'
    || canonicalJson(row.assurance) !== canonicalJson(COOPERATIVE_ASSURANCE)
    || row.confirmation_digest !== digest(replacement ? 'Approval: ' + row.source_gate : sourceRevisionConfirmation({ runId: row.run_id, revisionId: row.previous_revision_id, operationId: row.operation_id, sourceGate: row.source_gate, previewDigest: row.preview_digest })))) return false;
  if ((row.policy_version !== 2 || !['PRD', 'SD', 'TP', 'Brownfield Analysis', 'CD+Tests', 'QA', 'UAT'].includes(row.initiating_phase)
    || ![row.impact_digest, row.quality_digest].every(hashes))) return false;
  return row.source_gate !== "UR" || row.analyses.every(item => item.disposition === "reassess");
}

// This history is authority only as part of the sealed Run, never a second workflow store.
export function readSourceRevisions(content) {
  const lines = String(content).replace(/\r\n?/gu, "\n").split("\n");
  const starts = lines.flatMap((line, i) => /^## Source Revisions\s*$/u.test(line) ? [i] : []);
  if (!starts.length) return { present: false, valid: true, receipts: [] };
  const invalid = () => ({ present: true, valid: false, receipts: [] });
  if (starts.length !== 1) return invalid();
  const start = starts[0]; let end = start + 1;
  while (end < lines.length && !/^#{1,2} /u.test(lines[end])) end++;
  const body = lines.slice(start + 1, end).map(line => line.trim()).filter(Boolean);
  if (body[0] !== "- schema_version: 1" || body[1] !== "| operation_id | receipt_digest | receipt |"
      || !/^\|[-:|\s]+\|$/u.test(body[2] ?? "")) return invalid();
  const receipts = [], ids = new Set(), effects = new Set(); let revision = 1;
  for (const line of body.slice(3)) {
    const cells = line.match(/^\| ([^|]+) \| ([^|]+) \| ([A-Za-z0-9_-]+) \|$/u);
    if (!cells || cells[3].length > 131072) return invalid();
    try {
      const bytes = Buffer.from(cells[3], "base64url");
      const json = new TextDecoder("utf-8", { fatal: true }).decode(bytes), row = JSON.parse(json);
      if (bytes.toString("base64url") !== cells[3] || canonicalJson(row) !== json || !validSourceRevision(row)
          || row.operation_id !== cells[1] || sourceRevisionDigest(row) !== cells[2] || ids.has(row.operation_id)
          || effects.has(row.resulting_revision_id) || row.revision <= revision) return invalid();
      receipts.push(row); ids.add(row.operation_id); effects.add(row.resulting_revision_id); revision = row.revision;
    } catch { return invalid(); }
  }
  return receipts.length ? { present: true, valid: true, receipts, start, end } : invalid();
}

export function appendSourceRevision(content, receipt) {
  const history = readSourceRevisions(content);
  if (!history.valid || !validSourceRevision(receipt)) throw Error("AGDF_SOURCE_REVISIONS_INVALID");
  const block = ["## Source Revisions", "", "- schema_version: 1", "", "| operation_id | receipt_digest | receipt |", "|---|---|---|",
    ...[...history.receipts, receipt].map(row => `| ${row.operation_id} | ${sourceRevisionDigest(row)} | ${Buffer.from(canonicalJson(row)).toString("base64url")} |`), ""];
  const lines = String(content).split("\n");
  const next = history.present ? [...lines.slice(0, history.start), ...block, ...lines.slice(history.end)].join("\n")
    : `${String(content).trimEnd()}\n\n${block.join("\n")}`;
  if (!readSourceRevisions(next).valid) throw Error("AGDF_SOURCE_REVISIONS_INVALID");
  return next;
}

export function assertSourceRevisionsChange(before, after, appended) {
  const old = readSourceRevisions(before), next = readSourceRevisions(after);
  if (!old.valid || !next.valid || next.present !== (old.present || Boolean(appended))
      || canonicalJson(next.receipts) !== canonicalJson(appended ? [...old.receipts, appended] : old.receipts)) {
    throw Error("AGDF_SOURCE_REVISIONS_CHANGED");
  }
}

export function bindingIsEffective(content, receipt) {
  const history = readSourceRevisions(content);
  return history.valid && !history.receipts.some(row => row.invalidated_bindings.includes(receipt.binding_id));
}

// Only this explicitly linked group may share one committed Run revision.
export function validReplacementRecords(row, approvals, bindings, evidence) {
  const replacement = row.replacement;
  const sameEffect = effect => effect?.previous_revision_id === row.previous_revision_id
    && effect.resulting_revision_id === row.resulting_revision_id && effect.revision === row.revision;
  const approved = approvals.find(r => r.operation_id === replacement.approval_id);
  if (!approved || !sameEffect(approved.effect) || approved.binding.target_id !== row.target_id
    || approved.binding.presentation_id !== replacement.presentation_id || approved.binding.gate !== row.source_gate
    || approved.effect.presentation_digest !== replacement.presentation_digest || approved.effect.artefact_digest !== replacement.source_digest
    || approved.command_digest !== row.command_digest) return false;
  const mapping = bindings.find(b => b.binding_id === replacement.binding_id);
  if (row.source_gate !== 'UR' && (!mapping || !sameEffect(mapping.operation) || mapping.target_id !== row.target_id
    || mapping.destination.digest !== replacement.source_digest || mapping.destination.type !== row.source_gate
    || mapping.operation.request_digest !== row.command_digest)) return false;
  const records = replacement.evidence.map(id => evidence.find(r => r.operation_id === id));
  if (!records.every(r => r?.action === 'source_revision.approve' && r.run_id === row.run_id)) return false;
  if (row.source_gate === 'UR') return records.length === 1 && records[0].step === 'ur'
    && records[0].report.path === runDocumentPath(row.run_id, 'UR.md') && records[0].report.digest === replacement.source_digest;
  const allowed = { route: 'BROWNFIELD_REVIEW.md', 'UX Intent Definition': 'UX_INTENT_DEFINITION.md' };
  if (new Set(records.map(r => r.step)).size !== records.length
    || !records.every(r => Object.hasOwn(allowed, r.step) && r.report.path === runDocumentPath(row.run_id, allowed[r.step]))) return false;
  return row.analyses.filter(a => a.disposition === 'reassess').every(a => records.some(r =>
    r.step === (a.type === 'Brownfield Review' ? 'route' : a.type)));
}

export function sourceRevisionObservation(content, unavailable = false) {
  const history = readSourceRevisions(content);
  if (!history.present) return null;
  return { status: unavailable || !history.valid ? "unavailable" : "verified",
    archive_authority: "historical_evidence_only", entries: history.receipts.map(row => ({
      operation_id: row.operation_id, source_gate: row.source_gate, previous_revision_id: row.previous_revision_id,
      resulting_revision_id: row.resulting_revision_id, archive: row.archive, superseded_sources: SOURCE_GATES.slice(SOURCE_GATES.indexOf(row.source_gate)),
    })) };
}

export function validSourceRevisionEffect(before, after, receipt) {
  const steps = ["Brownfield Review", "UX Intent Definition", "Brownfield Analysis", "CD+Tests", "CR", "Code Review", "TP Review", "Clean Review", "Clean Implementation Review"];
  const state = text => parseControlState(text, { userGates: APPROVAL_GATES, internalSteps: steps });
  const old = state(before), next = state(after), index = SOURCE_GATES.indexOf(receipt.source_gate);
  return SOURCE_GATES.every((gate, i) => i < index
    ? canonicalJson(next.approvals.get(gate)) === canonicalJson(old.approvals.get(gate))
      && next.artefacts.get(gate)?.path === old.artefacts.get(gate)?.path && next.artefacts.get(gate)?.status === "approved"
    : receipt.replacement && i === index ? next.approvals.get(gate)?.status === 'approved'
      && next.artefacts.get(gate)?.path === runDocumentPath(receipt.run_id, gate + '.md') && next.artefacts.get(gate)?.status === 'approved'
    : next.approvals.get(gate)?.status === "missing" && !next.approvals.get(gate)?.evidence
      && next.artefacts.get(gate)?.status === "missing" && !next.artefacts.get(gate)?.path
      && !next.artefact_chain.some(row => row.from === gate))
    && ["QA", "UAT"].every(gate => next.approvals.get(gate)?.status === 'missing' && !next.approvals.get(gate)?.evidence
        && (!old.artefacts.has(gate) || next.artefacts.get(gate)?.status === 'missing' && !next.artefacts.get(gate)?.path))
    && steps.filter(type => ["Brownfield Analysis", "CD+Tests", "CR"].includes(type) || old.artefacts.has(type) && !["Brownfield Review", "UX Intent Definition"].includes(type))
      .every(type => next.artefacts.get(type)?.status === "missing" && !next.artefacts.get(type)?.path)
    && receipt.analyses.every(row => row.disposition === "retain"
      ? canonicalJson(old.artefacts.get(row.type)) === canonicalJson(next.artefacts.get(row.type))
      : receipt.replacement && receipt.source_gate !== 'UR' ? next.artefacts.get(row.type)?.status === 'done'
      : next.artefacts.get(row.type)?.status === "missing" && !next.artefacts.get(row.type)?.path)
    && (receipt.source_gate !== "UR" && (receipt.replacement || !receipt.analyses.some(row => row.type === "Brownfield Review" && row.disposition === "reassess"))
      || next.artefacts.get("Brownfield Review")?.status === "missing" && next.mode_slice_decision.decision === "undecided");
}
