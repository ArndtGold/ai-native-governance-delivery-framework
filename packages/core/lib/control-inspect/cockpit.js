import { readCockpitArchive, readArchiveDocument } from './cockpit-archive.js';
import { runControlPath, runDocumentPath, runEvidencePath } from '../control-state/run-identity.js';
import { PRESENTATION_ID_PATTERN, validateRunPresentationEnvelope } from '../control-state/run-presentation-envelope.js';
import { existsSync } from '../control-read/fs.js';
import { RUN_ID_PATTERN } from '../control-state/run-identity.js';
import { join, posix, sep } from 'node:path';
import { randomUUID, createHash } from 'node:crypto';
import { captureControlScope, fail, READ_LIMITS } from '../control-read/snapshot.js';
import { withControlReadView } from '../control-read/fs.js';
import { discoverRuns } from '../control-state/run-state-reader.js';
import { readRunState, readArtefactHeading } from '../control-evaluation/run-state.js';
import { evaluateGateCheck } from '../control-evaluation/gate-check.js';
import { isSafeControlRelativePath } from '../control-state/contained-file.js';
import { resolveControlCommandTarget } from '../control-state/approval-command-contract.js';
import { localePack } from '../interaction-presentation.js';
import { runIdentity } from '../control-state/run-title.js';
import { interactionLocales, resolveArtifactPresentationLanguages } from '../resources/context.js';
import { projectCockpitSummary } from '../control-state/run-presentation-render.js';
import { projectCockpitContext, composeCockpitPacket } from './cockpit-context.js';
import { projectCockpitWork } from './cockpit-work.js';
import { readControlLayout } from '../control-state/control-layout.js';
import { inspectPlannedEntry } from '../control-state/planned-entry.js';
import { runWorkSummary } from '../control-evaluation/run-work-summary.js';
import { runSealState } from '../control-state/run-seal.js';
import { documentVersionFields } from '../control-state/document-version.js';
import { canonicalEvidenceDigest } from '../control-state/evidence-bindings.js';
import { ARTIFACT_READINESS_GATES, projectArtifactReadiness, describeArtifactReadiness } from './artifact-readiness.js';
import { artefactFileDigest } from '../control-state/run-seal-compute.js';
import { inspectApprovedArtefact } from '../control-state/artefact-binding-proof.js';
import { runClosure } from '../control-state/run-operations.js';
import { runLastActivity } from '../control-state/run-inventory.js';
import { projectRunEntry, readUrFacts } from '../companion/run-view.js';
// Shared with the companion run view, in a module every runtime profile carries.
import { boundedCode, projectCockpitAssessment } from './run-classification.js';
export { boundedCode, projectCockpitAssessment };

const CONTROL = '.agdf/control/';
const SUPPORTED = new Map([['md', 'markdown'], ['json', 'json'], ['txt', 'text'], ['log', 'text']]);
const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
const DOCUMENT_GATES = new Set(['UR', 'PRD', 'SD', 'TP', 'QA', 'UAT']);
const DESCRIPTION_LIMIT = 256 * 1024;
const rawDigest = bytes => createHash('sha256').update(bytes).digest('hex');
const assertDescriptionBound = value => { if (Buffer.byteLength(JSON.stringify(value)) > DESCRIPTION_LIMIT) fail('resource_limit'); };
const storedObjective = content => content?.match(/(?:^|\n)## Objective\s*\n([\s\S]*?)(?=\n## |$)/)?.[1]?.trim() ?? null;
const companionText = value => typeof value === 'string' ? value.slice(0, 500) : '';
const activity = row => Date.parse(row.meta.updated_at || row.last_updated_at) || 0;
const activeRuns = runs => runs.filter(row => row.valid && row.meta.lifecycle === 'active')
  .sort((a, b) => activity(b) - activity(a) || a.run_id.localeCompare(b.run_id));
// History of an ended Run, read only from its sealed closure receipt; null for every other Run.
export function projectRunClosure(content) {
  const closure = runClosure(content);
  return closure && { outcome: closure.outcome, reason: closure.reason, successor: closure.successor, confirmed_by: closure.confirmed_by,
    closed_at: closure.closed_at, operation_id: closure.operation_id, receipt: closure.receipt, authorizes: false };
}


export function createCockpitReader(root, options = {}) {
  let view = null, details = new Map(), documents = new Map();
  let graph = null, inspected = null, packet = null;
  let plannedRows = new Map(), archiveRows = new Map();
  // One result belongs to this existing reader, never to a shared or durable cache.
  let checkedDraft = null;
  const invalidate = () => { packet = null; };
  const target = { target_id: resolveControlCommandTarget(root).target_id, display_path: root };
  const meta = () => ({ schema_version: '2', target, snapshot_id: view?.snapshot_id ?? null,
    observed_as_of: view?.observed_as_of ?? null, source_digest: view?.digest ?? null });
  const envelope = (data, state = 'available', code = null, retryable = false) => ({ ...meta(), state, code, retryable, data });
  function evaluation(state, report, lifecycle) {
    const pack = localePack(interactionLocales, 'de');
    const en = localePack(interactionLocales, 'en');
    const label = value => {
      for (const [source, localized] of [[en.operationalValues, pack.operationalValues], [en.primary?.actions, pack.primary?.actions], [en.primary?.afterApproval, pack.primary?.afterApproval]]) {
        const key = Object.keys(source ?? {}).find(k => source[k] === value);
        if (key && typeof localized?.[key] === 'string') return localized[key];
      }
      return null;
    };
    return {
      status: report.status, current_gate: report.current_gate, blocking_reason: report.blocking_reason,
      missing_approval: report.missing_approval, next_allowed_action: report.next_allowed_action,
      next_action_de: label(report.next_allowed_action), allowed: report.allowed, forbidden: report.forbidden,
      control_assessment: projectCockpitAssessment(report, lifecycle),
      doctor_status: report.doctor_status, quality_outlook: report.quality_outlook,
      diagnostics: [...(report.doctor_report?.findings ?? []), ...(report.delivery_map?.findings ?? [])],
      approvals: [...state.approvals].map(([gate, row]) => ({ gate, ...row })),
      missing_evidence: state.missing_evidence,
      next_operation: report.next_operation, completion: report.completion,
      git_evidence: 'unavailable',
    };
  }
  function manifest(runId, state) {
    const result = [];
    const paths = new Set();
    // Keep Run State and artefact registrations ahead of standalone evidence reports.
    const rows = [{ type: 'Run State', path: state.path?.split(sep).join(posix.sep) }, ...[...state.artefacts].map(([type, row]) => ({ type, ...row }))];
    const evidenceRoot = runEvidencePath(runId, '') + '/';
    for (const row of state.evidence_applicability.current) {
      const path = row.report?.path;
      if (row.available !== true || !path?.startsWith(evidenceRoot) || !isSafeControlRelativePath(path)
        || !SUPPORTED.has(path.split('.').at(-1)?.toLowerCase())) continue;
      const { bytes } = view.readOptionalFileSync(join(root, path), READ_LIMITS.preview);
      if (bytes && !bytes.includes(0)) rows.push({ type: 'Evidence', path });
    }
    for (const row of rows) {
      const path = String(row.path ?? '').replace(/^`|`$/g, '').trim();
      if (!path || path === 'none' || paths.has(path)) continue;
      paths.add(path);
      const allowed = isSafeControlRelativePath(path) && path.startsWith(CONTROL);
      const resource = { resource_id: randomUUID(), run_id: runId, type: row.type, path: allowed ? path : null,
        registered_reference: path, status: allowed ? 'registered' : 'blocked' };
      result.push(resource); documents.set(resource.resource_id, resource);
    }
    return result;
  }
  // Match prepared bytes to the current gate evaluation, never to the newest filename.
  function uatPresentation(run, presentation, resources) {
    if (presentation?.current_gate !== 'UAT' || presentation.run_id !== run.run_id
      || presentation.revision_id !== run.meta.revision_id || !presentation.markdown) return null;
    const relative = runControlPath(run.run_id, 'presentations');
    const directory = join(root, relative);
    if (!view.existsSync(directory)) return null;
    const contentDigest = rawDigest(presentation.markdown);
    for (const name of view.readdirSync(directory)) {
      const id = name.slice(0, -5);
      if (!name.endsWith('.json') || !PRESENTATION_ID_PATTERN.test(id)) continue;
      const metadata = view.readOptionalFileSync(join(directory, name), DESCRIPTION_LIMIT).bytes;
      if (!metadata) continue;
      let envelope;
      try { envelope = JSON.parse(metadata); } catch { continue; }
      const { record } = validateRunPresentationEnvelope(envelope, {
        runId: run.run_id, revisionId: run.meta.revision_id, gate: 'UAT', presentationId: id,
      });
      if (record?.document_digest !== 'sha256:' + contentDigest || record.presentation_language !== presentation.presentation_language
        || record.artefact_digest !== presentation.artefact_digest
        || record.summary_digest !== presentation.summary_digest || record.content_digest !== run.meta.content_seal) continue;
      const path = posix.join(relative, id + '.document');
      const bytes = view.readOptionalFileSync(join(root, path), READ_LIMITS.preview).bytes;
      if (!bytes || bytes.length !== record.document_bytes || rawDigest(bytes) !== contentDigest) continue;
      const resource = { resource_id: randomUUID(), run_id: run.run_id, type: 'UAT Presentation', path,
        registered_reference: path, status: 'registered' };
      resources.push(resource);
      documents.set(resource.resource_id, resource);
      return { resource_id: resource.resource_id, content_digest: contentDigest };
    }
    return null;
  }
  function readableSource(resource) {
    if (!resource || !SUPPORTED.has(resource.path.split('.').at(-1)?.toLowerCase())) return null;
    const { bytes } = view.readOptionalFileSync(join(root, resource.path), READ_LIMITS.preview);
    if (!bytes || bytes.includes(0)) return null;
    try { decoder.decode(bytes); } catch { return null; }
    return { resource_id: resource.resource_id, content_digest: rawDigest(bytes) };
  }
  // The canonical gate-check reads registered sources outside the control scope, which this
  // reader never opens. Report that as unevaluated instead of a divergent second evaluation.
  function outOfScopeEvaluation(state, paths) {
    return { status: 'not_evaluated', current_gate: state.current_gate, blocking_reason: 'not_evaluated',
      missing_approval: 'not_evaluated', next_allowed_action: state.next_allowed_action, next_action_de: null,
      allowed: [], forbidden: [], control_assessment: { state: 'unconfirmed', authorizes: false },
      doctor_status: 'not_evaluated', quality_outlook: 'not_evaluated',
      diagnostics: paths.map(path => ({ code: 'evaluation_out_of_scope', severity: 'warning', path,
        message: 'The gate evaluation depends on a registered source outside .agdf/control, which the cockpit does not read.',
        next_step: 'Check the current gate with the existing AGDF gate-check.' })),
      approvals: [...state.approvals].map(([gate, row]) => ({ gate, ...row })),
      missing_evidence: state.missing_evidence, git_evidence: 'unavailable' };
  }
  function detail(run) {
    const state = readRunState(root, { runId: run.run_id, ignoreRunIdEnv: true, readArtefact: path => {
      // Optional applicability observations cannot traverse an out-of-scope registration.
      if (!isSafeControlRelativePath(path) || !path.startsWith(CONTROL)) return undefined;
      const file = view.readOptionalFileSync(join(root, path), READ_LIMITS.file);
      return file.bytes ? decoder.decode(file.bytes) : undefined;
    } });
    const resources = manifest(run.run_id, state);
    const outside = resources.filter(r => r.status === 'blocked' && isSafeControlRelativePath(r.registered_reference)).map(r => r.registered_reference);
    const report = outside.length ? null : evaluateGateCheck(root, { runId: run.run_id, ignoreRunIdEnv: true });
    const assessed = report ? evaluation(state, report, run.meta.lifecycle) : outOfScopeEvaluation(state, outside);
    const companion = report?.status_card && assessed.control_assessment.state !== 'unconfirmed'
      ? projectRunEntry({ run_id: run.run_id, lifecycle: run.meta.lifecycle }, report, { language: 'de' }) : undefined;
    const decisionGate = report?.current_gate;
    const operation = report?.next_operation;
    const decision = report?.status === 'open' && report.blocking_reason === 'none'
      && report.missing_approval === `Approval: ${decisionGate}` && operation?.type === 'human_gate_decision'
      && operation.actor === 'human' && operation.gate === decisionGate
      ? state.presentation_decisions.get(decisionGate) : null;
    const acceptance = companion && decisionGate === 'UAT' && decision?.available && !decision.decided
      ? uatPresentation(run, report.approval_presentation, resources) : null;
    const work_summary = outside.length ? null : runWorkSummary(root, run.content, state.path);
    const draft_check = draftDescriptor(run, state, report);
    const document_states = documentStates(run, state, report, resources, draft_check);
    const finding = assessed.control_assessment.state === 'blocked' && resources.find(resource => resource.status === 'registered'
      && resource.path === work_summary?.decisive_obligation?.source_path);
    const findingSource = readableSource(finding);
    const closeout = companion && readableSource(resources.find(resource => resource.type === 'OR'
      && resource.status === 'registered' && resource.path === runDocumentPath(run.run_id, 'OR.md')));
    const ur = state.artefacts.get('UR');
    const urFacts = companion && ur && readUrFacts(root, String(ur.path ?? '').replace(/^`|`$/g, '').trim(), 'de');
    const urTitle = urFacts?.heading || readArtefactHeading(root, ur).replace(/^UR:\s*/i, '').trim();
    const companionGoal = urFacts?.sourceLanguage === 'de' ? urFacts.authoredGoal : urFacts?.localizedGoal;
    const identity = runIdentity({ runId: run.run_id, runContent: run.content, urHeading: urTitle });
    return { run_id: run.run_id, revision_id: run.meta.revision_id, lifecycle: run.meta.lifecycle,
      // The newest receipt time; the companion card keeps an uncertain outcome until a later one (SDD-006).
      last_activity: runLastActivity(run.content),
      closure: projectRunClosure(run.content), work_summary,
      ...(companion && { figure: companion.figure, companion: { route: companion.mode, path: companion.path,
        next_text: companionText(companion.next_step_text), blocking_text: companionText(companion.blocking_text),
        ...(companionGoal && { goal: companionText(companionGoal) }),
        ...(decision?.available && !decision.decided && { decision_material_version: decision.material_version }),
        ...(acceptance && { uat_presentation: acceptance }),
        ...(closeout && { closeout_report: closeout }), ...(findingSource && { finding: findingSource }) } }),
      // The cockpit identifies the undertaking; the gate card can still name its current artefact.
      // The detail shows the stored Objective as written, placeholders included (owner decision);
      // the title follows the shared Run title rule.
      objective: storedObjective(run.content), title_source: identity.title_source, title: identity.title,
      evaluation: assessed, persisted: { current_gate: state.current_gate, next_allowed_action: state.next_allowed_action,
        decision: report?.status ?? 'unavailable', artefacts: [...state.artefacts].map(([type, value]) => ({ type, ...value })) },
      context_graph: { refs: state.context_graph.refs }, resources,
      draft_check, document_states, evidence_applicability: Object.fromEntries(['current', 'superseded', 'applicability_unknown'].map(group => [group,
        state.evidence_applicability[group].map(row => ({ step: row.step ?? null, path: row.report?.path ?? row.source, reason: row.reason, available: row.available }))])) };
  }
  function documentStates(run, state, report, resources, draft) {
    const integrity = !!report && report.doctor_status !== 'fail' && runSealState(root, run.content).status === 'valid';
    const records = resources.filter(r => DOCUMENT_GATES.has(r.type)).map(resource => {
      const approval = state.approvals.get(resource.type);
      const recorded_approval = approval?.status === 'approved' ? { status: approval.status, evidence: approval.evidence ?? '' } : null;
      const record = { schema_version: '1', resource_id: resource.resource_id, run_id: run.run_id,
        revision_id: run.meta.revision_id, type: resource.type, registered_reference: resource.registered_reference,
        source_state: 'unavailable', content_digest: null, state: 'unavailable', version_kind: 'unavailable',
        reason: 'document_unavailable', recorded_approval, check: null, authorizes: false };
      if (resource.status === 'blocked') return { ...record, source_state: 'blocked', reason: 'resource_denied' };
      const file = view.readOptionalFileSync(join(root, resource.path), READ_LIMITS.file);
      if (!file.bytes) return { ...record, source_state: file.code === 'document_missing' || file.code === 'missing' ? 'missing' : 'unavailable', reason: file.code ?? 'document_missing' };
      if (!SUPPORTED.has(resource.path.split('.').at(-1)?.toLowerCase()) || file.bytes.length > READ_LIMITS.preview)
        return { ...record, source_state: 'unsupported', reason: file.bytes.length > READ_LIMITS.preview ? 'resource_limit' : 'document_unsupported' };
      try { if (decoder.decode(file.bytes).includes('\0')) throw Error(); }
      catch { return { ...record, source_state: 'unsupported', reason: 'document_unsupported' }; }
      record.source_state = 'available'; record.content_digest = rawDigest(file.bytes); record.version_kind = 'current';
      if (integrity) Object.assign(record, documentVersionFields(run.content, resource.type, canonicalEvidenceDigest(decoder.decode(file.bytes))));
      if (recorded_approval) {
        const proof = integrity ? inspectApprovedArtefact(root, { ...state, meta: { ...run.meta, run_id: run.run_id } }, resource.type) : null;
        const confirmed = proof?.confirmed && proof.path === resource.path && proof.raw_digest === `sha256:${record.content_digest}`;
        return { ...record, state: confirmed ? 'approved' : 'approval_unconfirmed', version_kind: confirmed ? 'approved' : 'current',
          reason: confirmed ? null : integrity ? proof?.reason ?? 'approval_source_mismatch' : 'artifact_run_integrity' };
      }
      const registered = state.artefacts.get(resource.type);
      if (registered?.status !== 'draft' || approval && !['missing', 'not_applicable'].includes(approval.status))
        return { ...record, reason: 'document_status_unconfirmed' };
      record.version_kind = 'draft'; record.state = 'draft'; record.reason = 'not_checked';
      if (draft.source.gate !== resource.type || draft.source.artifact_path !== resource.path)
        return { ...record, state: 'check_unavailable', reason: 'artifact_gate_invalid' };
      if (!draft.source.available) return { ...record, state: 'check_unavailable', reason: draft.source.reason };
      if (!draft.result) return record;
      record.check = { ...draft, content_digest: record.content_digest };
      return { ...record, state: draft.display.state === 'passed' ? 'draft_checked'
        : draft.display.state === 'corrections_required' ? 'revision_required' : 'check_unavailable', reason: draft.display.reason };
    });
    assertDescriptionBound(records);
    return records;
  }
  function draftDescriptor(run, state, report) {
    const gate = report?.current_gate ?? state.current_gate;
    const source = { run_id: run.run_id, gate, revision_id: run.meta.revision_id,
      artifact_path: ARTIFACT_READINESS_GATES.includes(gate) ? `${runDocumentPath(run.run_id, '')}/${gate}.md` : null,
      artifact_digest: null, available: false, reason: 'artifact_gate_invalid' };
    if (!source.artifact_path) {
      checkedDraft = null;
      return { source, result: null, display: { state: 'unavailable', reason: source.reason, recovery: 'authoring' } };
    }
    // An optional denied source is observed but never traversed. Absence is a real dependency.
    const file = view.readOptionalFileSync(join(root, source.artifact_path), READ_LIMITS.file);
    source.reason = file.code ?? (run.meta.lifecycle !== 'active' ? 'artifact_run_inactive'
      : state.approvals.get(gate)?.status === 'approved' ? 'artifact_already_approved'
      : state.artefacts.get(gate)?.path && state.artefacts.get(gate).path !== source.artifact_path ? 'artifact_path_conflict'
      : !report ? 'evaluation_out_of_scope' : runSealState(root, run.content).status !== 'valid' ? 'artifact_run_integrity' : null);
    if (file.bytes) source.artifact_digest = artefactFileDigest(root, source.artifact_path);
    source.available = source.reason === null;
    const raw = file.bytes ? rawDigest(file.bytes) : null;
    if (checkedDraft && source.available && checkedDraft.target_id === target.target_id && checkedDraft.content_digest === raw
        && ['run_id', 'gate', 'revision_id', 'artifact_path', 'artifact_digest'].every(key => checkedDraft.source[key] === source[key])) {
      return { source, result: checkedDraft.result, display: checkedDraft.display };
    }
    checkedDraft = null;
    return { source, result: null, display: { state: source.available ? 'unchecked' : 'unavailable', reason: source.reason, recovery: source.available ? 'check' : 'authoring' } };
  }
  function assertSnapshot(id) {
    if (!view || id !== view.snapshot_id) fail('resource_denied');
    try {
      view.revalidate();
    } catch (error) { checkedDraft = null; invalidate(); inspected = null; graph = null; throw error; }
  }
  // Only the gate preview shows the authored summary; full document reads stay content-only.
  function readDocument(resourceId, { withSummary = false } = {}) {
      const resource = documents.get(resourceId);
      if (!resource) fail('resource_denied');
      if (resource.status === 'blocked') return envelope({ resource }, 'blocked', 'resource_denied');
      const acceptance = details.get(resource.run_id)?.data?.companion?.uat_presentation;
      const format = acceptance?.resource_id === resourceId ? 'markdown' : SUPPORTED.get(resource.path.split('.').at(-1)?.toLowerCase());
      if (!view.existsSync(join(root, resource.path))) return envelope({ resource }, 'missing', 'document_missing', true);
      if (!format) return envelope({ resource }, 'unsupported', 'document_unsupported');
      const bytes = view.readFileSync(join(root, resource.path));
      if (bytes.length > READ_LIMITS.preview) return envelope({ resource, reason: 'preview_limit' }, 'unsupported', 'resource_limit');
      let content;
      try { content = decoder.decode(bytes); if (content.includes('\0')) throw Error(); }
      catch { return envelope({ resource, reason: 'invalid_utf8' }, 'unsupported', 'document_unsupported'); }
      const links = {};
      // A navigation map is private to this run. Unknown/external URLs stay inert in React.
      const resources = details.get(resource.run_id)?.data?.resources ?? [];
      for (const match of content.matchAll(/\]\(([^\s)]+)(?:\s+[^)]*)?\)/g)) {
        const href = match[1];
        if (/[:\\\0]/.test(href) || href.startsWith('/') || href.startsWith('#')) continue;
        let decoded;
        try { decoded = decodeURIComponent(href.split('#')[0]); } catch { continue; }
        const targetPath = decoded.startsWith(CONTROL) ? decoded : posix.normalize(posix.join(posix.dirname(resource.path), decoded));
        const registered = resources.find(r => r.path === targetPath && r.status === 'registered');
        if (registered) links[href] = registered.resource_id;
      }
      const document_state = details.get(resource.run_id)?.data?.document_states?.find(row => row.resource_id === resourceId);
      const summary = withSummary && format === 'markdown' && document_state && ['UR', 'PRD', 'SD', 'TP'].includes(resource.type)
        ? projectCockpitSummary(resource.type, content, resolveArtifactPresentationLanguages(root, 'de'), { runId: resource.run_id,
          revisionId: document_state.revision_id, artefactPath: resource.path }) : null;
      const cockpit_summary = summary && { ...summary, run_id: resource.run_id, resource_id: resource.resource_id,
        revision_id: document_state.revision_id, content_digest: rawDigest(bytes) };
      return envelope({ resource, format, content, content_digest: rawDigest(bytes), links, ...(document_state ? { document_state } : {}), ...(cockpit_summary ? { cockpit_summary } : {}) });
  }
  function discardScope(retainCheck = false) {
    if (!retainCheck) checkedDraft = null;
    invalidate(); inspected = null; graph = null; view = null;
    details = new Map(); documents = new Map();
    plannedRows = new Map(); archiveRows = new Map();
  }
  function selectedRun(runId) {
    const runs = discoverRuns(root);
    const run = runs.find(row => row.run_id === runId);
    if (!run) { checkedDraft = null; return { state: 'missing', code: 'run_missing', data: { kind: 'run', requested_run_id: runId, run: null } }; }
    // An open transaction journal fences all document reads until its Run has settled.
    if (!run.valid && run.findings.some(row => row.code === 'AGDF_RUN_STEP_RECOVERY_REQUIRED')) {
      checkedDraft = null;
      return { state: 'blocked', code: 'run_step_pending', data: null };
    }
    if (!run.valid) { checkedDraft = null; return { state: run.findings.some(row => row.classification === 'unsupported_version') ? 'unsupported' : 'invalid', code: run.findings.some(row => row.classification === 'unsupported_version') ? 'run_version_unsupported' : 'invalid_run', data: { kind: 'run', requested_run_id: runId,
      run: { run_id: runId, revision_id: null, lifecycle: null, resources: [], diagnostics: run.findings } } };
    }
    const data = detail(run);
    // Reuse the captured project inventory. The footer needs only the ordered IDs,
    // so it can browse without replacing the card's snapshot with an overview read.
    data.active_run_ids = activeRuns(runs).map(row => row.run_id);
    details.set(runId, { state: 'available', code: null, data });
    return { state: 'available', code: null, data: { kind: 'run', run: data } };
  }
  function replaceScope(project, retainCheck = false) {
    // Incoming opaque selectors have already been checked. Drop retained bytes
    // before recording a candidate; a failed candidate never restores them.
    discardScope(retainCheck);
    try {
      if (existsSync(join(root, '.agdf/control'))) readControlLayout(root);
      const captured = captureControlScope(root, candidate => {
        view = candidate; details = new Map(); documents = new Map(); graph = null; inspected = null;
        return project();
      }, options);
      view = captured.view;
      return envelope(captured.data.data, captured.data.state, captured.data.code, !!captured.data.code);
    } catch (error) { discardScope(); const code = boundedCode(error); return envelope(null, code.endsWith('_unsupported') ? 'unsupported' : 'error', code, true); }
  }
  const sameRegistration = (a, b) => a.run_id === b.run_id && a.type === b.type && a.registered_reference === b.registered_reference;
  function workScope(removedRunId = null) {
    readControlLayout(root);
    const result = projectCockpitWork(root);
    plannedRows = new Map(); archiveRows = new Map();
    if (result.data) result.data.entries.forEach(row => {
      if (row.kind === 'run') row.selectable = row.selectable && existsSync(join(root, '.agdf/control/runs', row.key, 'RUN_STATE.md'));
      row.row_id = randomUUID();
      if (row.kind === 'archive') archiveRows.set(row.row_id, { id: row.key, digest: row.source.digest });
      if (row.kind === 'planned') plannedRows.set(row.row_id, { plan_id: row.key, digest: row.source.digest });
    });
    if (result.data) Object.assign(result.data, { file_count: view.file_count, byte_count: view.byte_count,
      ...(removedRunId ? { removed_run_id: removedRunId } : {}) });
    return result;
  }
  function reopenRun(runId, wasInspected) {
    const selected = selectedRun(runId);
    return selected.code === 'run_missing' && wasInspected ? workScope(runId) : selected;
  }
  function selectedDocument(previous, runId) {
    const selected = selectedRun(runId);
    if (selected.state !== 'available') return selected;
    const resource = selected.data.run.resources.find(row => sameRegistration(row, previous));
    if (!resource) return { state: 'missing', code: 'document_removed', data: { kind: 'document', run: selected.data.run, document: null } };
    const document = readDocument(resource.resource_id);
    if (document.state === 'available') inspected = { resource_id: resource.resource_id, run_id: runId, snapshot_id: view.snapshot_id };
    return { state: document.state, code: document.code, data: { kind: 'document', run: selected.data.run, document: document.data } };
  }
  return Object.freeze({
    companionStart(preferredRunId) {
      const result = replaceScope(() => {
        const candidates = activeRuns(discoverRuns(root));
        const preferred = candidates.find(row => row.run_id === preferredRunId);
        const selected = preferred ?? candidates.find(row => {
          const candidate = detail(row);
          documents.clear();
          const { evaluation, persisted, figure } = candidate;
          const waiting = evaluation.status === 'open' && evaluation.blocking_reason === 'none'
            && evaluation.missing_approval === `Approval: ${evaluation.current_gate}`;
          return persisted.current_gate === evaluation.current_gate
            && persisted.next_allowed_action === evaluation.next_allowed_action
            && (waiting || evaluation.control_assessment.state === 'open'
              && (evaluation.next_operation?.actor === 'human' || figure?.reason.key === 'waitingDecision'));
        }) ?? candidates[0];
        return { state: 'available', code: null, data: { run_id: selected?.run_id ?? null } };
      });
      discardScope();
      return result;
    },
    snapshot(runId, scope = 'runs') {
      if (scope !== 'runs' || runId !== undefined && scope !== 'runs') fail('resource_denied');
      if (runId !== undefined && !RUN_ID_PATTERN.test(runId)) fail('resource_denied');
      const wasInspected = details.get(runId)?.state === 'available';
      return replaceScope(() => {
        if (view.control_absent) return { state: 'missing', code: 'control_absent', data: null };
        if (runId) return reopenRun(runId, wasInspected);
        return workScope();
      });
    },
    run(runId, id) {
      if (!RUN_ID_PATTERN.test(runId)) fail('resource_denied');
      assertSnapshot(id);
      const wasInspected = details.get(runId)?.state === 'available';
      return replaceScope(() => reopenRun(runId, wasInspected), true);
    },
    planned(rowId, id) {
      const selected = plannedRows.get(rowId);
      if (!selected) fail('resource_denied');
      assertSnapshot(id);
      const entry = withControlReadView(view, () => inspectPlannedEntry(root, selected.plan_id, { presentationLanguage: 'de' }));
      if (entry.digest !== selected.digest) fail('source_changed');
      view.revalidate();
      return envelope({ kind: 'planned', entry: { plan_id: entry.plan_id, title: entry.title, priority: entry.priority,
        path: entry.path, digest: entry.digest, content: entry.content, readiness: entry.readiness, authorizes: false } });
    },
    archive(rowId, id, resourceId) {
      const selected = archiveRows.get(rowId); if (!selected) fail('resource_denied');
      assertSnapshot(id);
      // The overview capture is frozen. Read an immutable archive reference in a
      // separate bounded capture, checking its index digest against that overview.
      const captured = captureControlScope(root, () => {
        const index = readCockpitArchive(root);
        if (!index || index.digest !== selected.digest) fail('source_changed');
        const run = index.entries.find(row => row.id === selected.id); if (!run) fail('resource_denied');
        const resources = run.documents.map(doc => { const h = rawDigest(Buffer.from(doc.path)); return { ...doc,
          resource_id: `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}` }; });
        const doc = resourceId === undefined ? null : resources.find(row => row.resource_id === resourceId);
        if (resourceId !== undefined && !doc) fail('resource_denied');
        const document = doc ? { resource_id: doc.resource_id, ...readArchiveDocument(root, doc) } : null;
        return { kind: 'archive', entry: { id: run.id, title: run.title, entry_kind: run.entry_kind, recorded_lifecycle: run.recorded_lifecycle,
          recorded_gate: run.recorded_gate, source_control_version: run.source_control_version, recorded_approvals: run.recorded_approvals, resources, authorizes: false }, document };
      }, options);
      assertSnapshot(id);
      return envelope(captured.data);
    },
    artifactReadiness(runId, id, gate, revision) {
      const previous = details.get(runId)?.data?.draft_check?.source;
      if (!previous || !previous.available || previous.gate !== gate || previous.revision_id !== revision) fail('resource_denied');
      assertSnapshot(id);
      return replaceScope(() => {
        const selected = selectedRun(runId);
        const current = selected.data?.run?.draft_check?.source;
        if (!current?.available || current.gate !== gate || current.revision_id !== revision
          || current.artifact_digest !== previous.artifact_digest || current.artifact_path !== previous.artifact_path) fail('source_changed');
        const result = projectArtifactReadiness(root, { runId, gate, expectedRevisionId: revision, presentationLanguage: 'de' });
        if (result.revision_id !== revision || result.artifact_digest && result.artifact_digest !== current.artifact_digest) fail('source_changed');
        const display = describeArtifactReadiness(result);
        checkedDraft = { target_id: target.target_id, source: current, content_digest: rawDigest(view.readFileSync(join(root, current.artifact_path))), result, display };
        assertDescriptionBound(checkedDraft);
        selected.data.run.draft_check = { source: current, result, display };
        const state = readRunState(root, { runId, ignoreRunIdEnv: true });
        selected.data.run.document_states = documentStates({ run_id: runId, meta: { revision_id: revision }, content: state.content }, state,
          selected.data.run.evaluation, selected.data.run.resources, selected.data.run.draft_check);
        return selected;
      });
    },
    preview(resourceId, id, runId) {
      const resource = documents.get(resourceId);
      if (!resource || resource.run_id !== runId) fail('resource_denied');
      assertSnapshot(id);
      const result = readDocument(resourceId, { withSummary: true });
      assertSnapshot(id);
      return result;
    },
    document(resourceId, id, runId) {
      // Check selectors before revalidation or replacing the legitimate view.
      const previous = documents.get(resourceId);
      if (!previous || runId !== undefined && previous.run_id !== runId) fail('resource_denied');
      assertSnapshot(id);
      return replaceScope(() => selectedDocument(previous, previous.run_id), true);
    },
    context(runId, id) {
      if (!details.has(runId)) fail('resource_denied');
      assertSnapshot(id);
      const previous = inspected ? documents.get(inspected.resource_id) : null;
      return replaceScope(() => {
        const selected = previous ? selectedDocument(previous, runId) : selectedRun(runId);
        if (selected.state !== 'available') return selected;
        const run = selected.data.run;
        graph = projectCockpitContext(view, root, runId, run.context_graph.refs);
        return { state: !graph.references.length ? 'empty' : graph.references.some(ref => ref.state !== 'available') ? 'partial' : 'available', code: null,
          data: { kind: 'context', run, document: selected.data.document ?? null, context: graph } };
      }, true);
    },
    prepareContext(input) {
      invalidate(); assertSnapshot(input.snapshot_id);
      const selected = details.get(input.run_id)?.data;
      if (!selected || selected.revision_id !== input.revision_id
        || inspected?.snapshot_id !== input.snapshot_id || inspected?.run_id !== input.run_id
        || inspected?.resource_id !== input.resource_id || documents.get(input.resource_id)?.run_id !== input.run_id) fail('resource_denied');
      if (!graph || graph.run_id !== input.run_id) graph = projectCockpitContext(view, root, input.run_id, selected.context_graph.refs);
      const document = readDocument(input.resource_id);
      if (document.state !== 'available') return envelope(null, 'blocked', 'context_unavailable');
      const composed = composeCockpitPacket({ ...meta(), run_id: input.run_id, revision_id: input.revision_id }, document.data, graph, input);
      // Even limit failures must not report measurements against a changed capture.
      assertSnapshot(input.snapshot_id);
      if (!composed.packet) return envelope({ byte_count: composed.byte_count, limit: composed.limit }, 'blocked', 'context_limit');
      packet = composed.packet;
      return envelope({ packet, byte_count: composed.byte_count, limit: composed.limit });
    },
    validateContext(contextId, generation) {
      if (!packet || packet.context_id !== contextId || packet.generation !== generation) return envelope(null, 'blocked', 'context_superseded');
      assertSnapshot(packet.snapshot_id);
      return envelope({ context_id: contextId, generation, current: true });
    },
    invalidateContext() { invalidate(); return envelope({ invalidated: true }); },
    freshness(id) { assertSnapshot(id); return envelope({ unchanged: true }); },
    dependencies() { return view?.dependencies ?? []; },
  });
}
