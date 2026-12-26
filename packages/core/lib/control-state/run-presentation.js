import { PRESENTATION_RECORD_VERSION, presentationByteLimit } from './run-presentation-envelope.js';
import { presentedDocumentVersionFields } from './document-version.js';
import { assertInputConfigurationCurrent } from '../resources/configuration.js';
import { bindInputResolution } from './input-resolution.js';
import { resolutionRecordVersion } from './input-resolution.js';
import { validateRunPresentationEnvelope, PRESENTATION_ID_PATTERN as UUID, PRESENTATION_RECOVERY as recovery } from "./run-presentation-envelope.js";
export { validateRunPresentationEnvelope } from "./run-presentation-envelope.js";
import { randomUUID } from "node:crypto";
import { closeSync, constants, fstatSync, fsyncSync, lstatSync, mkdirSync, existsSync, openSync, opendirSync, readSync, writeFileSync } from "node:fs";
import { atomicWrite, fsyncDirectory, withOwnedFileLock } from "./run-state-writer.js";
import { withControlMutation, markControlMutationEffect } from './control-layout.js';
import { dirname, join } from "node:path";
import { TextDecoder } from 'node:util';
import { runPath } from "./run-state-reader.js";
import { readRun, rejected, endedRunRejection } from "./run-state-edits.js";
import { APPROVAL_GATES, runSealState } from "./run-seal.js";
import { hash } from "./run-presentation-render.js";
import { resolveControlCommandTarget } from './approval-command-contract.js';
import { REVISION_ID_PATTERN, RUN_ID_PATTERN } from './run-identity.js';
import { prepareRunContentState } from '../control-evaluation/run-state.js';
import { previewForState } from './preview-review.js';
import { previewSnapshotBinding, publishPreviewSnapshot, readPreviewSnapshot, validateCurrentPreviewRecord } from './preview-snapshot.js';
import { buildRevisionPresentation, revisionHeading } from './revision-presentation.js';
import { withReadCause } from '../control-read/fs.js';
import { markdownFilePath } from './presentation-markdown.js';

// JSON Schema uses the pattern without RegExp flags.
const DISCOVERABLE_UUID = new RegExp(REVISION_ID_PATTERN.source, 'u');

export { renderReviewableApproval } from "./run-presentation-render.js";

function directory(path) {
  const stat = lstatSync(path);
  if (stat.isSymbolicLink() || !stat.isDirectory()) throw new Error("presentation_path_invalid");
  return stat;
}

function checkedRunDirectory(root, runId) {
  const path = dirname(runPath(root, runId));
  for (const dir of [root, join(root, ".agdf"), join(root, ".agdf", "control"), join(root, ".agdf", "control", "runs"), path]) directory(dir);
  const state = lstatSync(join(path, "RUN_STATE.md"));
  if (state.isSymbolicLink() || !state.isFile()) throw new Error("presentation_path_invalid");
  return path;
}

function binding(root, input, evaluateGateCheck) {
  const { runId, gate, revisionId, language, presentationId } = input;
  checkedRunDirectory(root, runId);
  const run = readRun(root, runId);
  if (run.rejection) throw new Error(run.rejection.reason);
  if (run.meta.revision_id !== revisionId) throw new Error("stale_revision");
  const seal = runSealState(root, run.content);
  if (seal.status !== "valid") throw new Error("presentation_state_changed");
  if (input.candidateRevision) return buildRevisionPresentation(root, input, run, (base, contentDigest) => {
    const { latest, damaged, highestUsed } = candidatePresentations(root, runId, gate, presentationId);
    const prior = latest?.record.candidate_revision;
    // A lost later version can still have a higher number that was shown.
    const highest = highestUsed(base ?? 0);
    const same = latest?.record.revision_id === revisionId && prior.content_digest === contentDigest
      && prior.document_version >= highest;
    return { document_version: same ? prior.document_version : highest + 1,
      sequence: (prior?.sequence ?? 0) + damaged + 1 };
  });
  const report = evaluateGateCheck(root, { runId, ...(language ? { presentationLanguage: language } : {}) });
  const artefactPresentation = report.approval_presentation;
  let text = artefactPresentation?.markdown;
  if (report.status !== "open" && report.blocking_reason && report.blocking_reason !== "none") {
    const error = new Error(report.blocking_reason);
    error.recovery = [report.next_allowed_action, ...(report.prd_readiness?.open_decisions ?? [])].filter(Boolean).join("\n\n");
    throw error;
  }
  if (report.status === "open" && report.current_gate === gate && report.missing_approval === `Approval: ${gate}`
      && !text && report.presentation_diagnostics?.approval_presentation_errors?.length) {
    const code = report.presentation_diagnostics.approval_presentation_errors[0];
    const error = new Error(code);
    error.recovery = report.presentation_diagnostics.approval_presentation_recovery
      ?? report.status_presentation?.markdown
      ?? recovery;
    throw error;
  }
  if (report.status !== "open" || report.current_gate !== gate || report.missing_approval !== `Approval: ${gate}`
      || report.approval_presentation?.revision_id !== revisionId || !text) throw new Error("approval_presentation_unavailable");
  const preview = gate === 'PRD' ? previewForState(root, prepareRunContentState(root, run.content, run.path)) : null;
  if (preview) {
    const path = join(root, '.agdf', 'control', 'runs', runId, 'control', 'presentations', `${presentationId}.preview.html`);
    const german = language?.startsWith('de');
    text += `\n\n[${german ? 'Geprüfte Vorschau öffnen' : 'Open checked preview'} · ${preview.descriptor.version}](<${markdownFilePath(path)}>)`;
  }
  return { run_id: runId, gate, revision_id: revisionId, content_digest: seal.actual.content_seal,
    artefact_digest: artefactPresentation.artefact_digest,
    summary_digest: artefactPresentation.summary_digest,
    presentation_language: report.approval_presentation.presentation_language, presentation_digest: hash(text), text,
    document_content: text,
    summary: artefactPresentation.summary_markdown,
    companion_text: artefactPresentation.companion_markdown,
    document_language: artefactPresentation.document_language,
    document_digest: hash(text),
    document_bytes: Buffer.byteLength(text, 'utf8'),
    ...(preview ? { preview_review: previewSnapshotBinding(preview, runId, presentationId), preview_content: preview } : {}),
    ...(artefactPresentation.qa_acceptance ? { qa_acceptance: artefactPresentation.qa_acceptance } : {}) };
}

// Evidence of a prepared presentation, NOT a signature or proof of human visibility.
export function prepareRunPresentation(root, input, { evaluateGateCheck, checkpoint = () => {} }) {
  if (!RUN_ID_PATTERN.test(input.runId ?? '')) return rejected(input.runId, 'run_id_invalid');
  return withOwnedFileLock(join(dirname(runPath(root, input.runId)), '.presentation'), () => withControlMutation(root, {
    resource: `presentation:${input.runId}`, operation_id: input.operationId ?? null, resume: true,
    proveOutcome: result => ['prepared', 'already_prepared'].includes(result?.outcome),
  }, () => prepareRunPresentationAdmitted(root, input, { evaluateGateCheck, checkpoint })));
}
function prepareRunPresentationAdmitted(root, input, { evaluateGateCheck, checkpoint }) {
  let effectStarted = false;
  const { runId, gate, operationId, requestDigest } = input;
  if (!APPROVAL_GATES.includes(gate)) return rejected(runId, "gate_invalid");
  if (operationId !== undefined && (!UUID.test(operationId) || !/^sha256:[0-9a-f]{64}$/u.test(requestDigest ?? ""))) return rejected(runId, "operation_binding_invalid");
  try {
    const presentationId = operationId ?? randomUUID();
    input = { ...input, presentationId };
    if (operationId) {
      const dir = join(checkedRunDirectory(root, runId), 'control', 'presentations');
      const path = join(dir, `${operationId}.json`);
      if (existsSync(path)) {
        const previous = validateRunPresentationRecord(root, { runId, gate, revisionId: input.revisionId, presentationId: operationId });
        if (previous.reason || previous.record.operation_id !== operationId || previous.record.request_digest !== requestDigest) return rejected(runId, "operation_payload_conflict");
        let text = null, summary = null, companion = null, version = {};
        try {
          if (previous.record.candidate_revision) input.candidateRevision = readRevisionCapsule(root, previous.record);
          const current = binding(root, input, evaluateGateCheck);
          if (current.presentation_digest === previous.record.presentation_digest && (!previous.record.candidate_revision
            || latestCandidatePresentation(root, runId, gate)?.record.presentation_id === previous.record.presentation_id)) {
            text = current.text; summary = current.summary; companion = current.companion_text;
            const run = readRun(root, runId);
            if (run.meta?.revision_id === input.revisionId) version = current.candidate_revision
              ? { document_version: current.candidate_revision.document_version } : presentedDocumentVersionFields(root, run.content, gate, current.artefact_digest);
          }
        } catch { /* Historical preparations cannot attest to a current document. */ }
        return Object.freeze({ ...previous.record, schema_version: "1", outcome: "already_prepared", record_digest: previous.digest,
          ...version, text, summary, companion_text: companion, historical_effect: true, next_action: text ? "Show the exact current text before waiting for a new deliberate reply." : "Observe current control; this historical preparation cannot authorize a current decision." });
      }
    }
    const current = readRun(root, runId), ended = current.rejection ? null : endedRunRejection(runId, current.content);
    if (ended) return ended;
    const prepared = binding(root, input, evaluateGateCheck);
    const dir = join(checkedRunDirectory(root, runId), 'control', 'presentations');
    assertInputConfigurationCurrent(root);
    const control = dirname(dir);
    if (!existsSync(control)) { mkdirSync(control); fsyncDirectory(dirname(control)); }
    directory(control);
    try { mkdirSync(dir); } catch (error) { if (error.code !== "EEXIST") throw error; }
    const identity = directory(dir);
    const { text, summary, companion_text: companion, document_content: documentContent, preview_content: previewContent, capsule, ...bindingRecord } = prepared;
    const record = bindInputResolution({ schema_version: PRESENTATION_RECORD_VERSION, presentation_id: presentationId, ...(operationId ? { operation_id: operationId, request_digest: requestDigest } : {}), created_at: new Date().toISOString(), ...bindingRecord });
    if (typeof documentContent !== 'string' || record.document_bytes > presentationByteLimit(record)) throw Error('presentation_document_invalid');
    // A contained snapshot belongs to the existing presentation owner. It never
    // substitutes a later mutable artefact or exposes a caller-selected path.
    let documentFd;
    try { documentFd = openSync(join(dir, `${presentationId}.document`), 'wx', 0o600); }
    catch (error) {
      // A interrupted preparation may have published only its exact snapshot.
      // Under the existing Run lock, the same UUID may resume from those bytes;
      // incomplete, altered or symlinked files remain untouched and reject.
      if (error.code !== 'EEXIST' || !operationId) throw error;
      readDocumentSnapshot(root, record);
    }
    if (documentFd !== undefined) {
      effectStarted = true; markControlMutationEffect();
      try { writeFileSync(documentFd, documentContent); fsyncSync(documentFd); } finally { closeSync(documentFd); }
    }
    fsyncDirectory(dir);
    checkpoint('presentation_document_published');
    if (capsule) {
      const path = join(dir, presentationId + '.candidate');
      try {
        const fd = openSync(path, 'wx', 0o600);
        try { writeFileSync(fd, capsule); fsyncSync(fd); } finally { closeSync(fd); }
      } catch (error) {
        if (error.code !== 'EEXIST') throw error;
        readRevisionCapsule(root, record);
      }
    }
    effectStarted = true; markControlMutationEffect();
    publishPreviewSnapshot(root, record, previewContent, { resume: Boolean(operationId), checkpoint });
    fsyncDirectory(dir);
    const body = JSON.stringify(record);
    const envelope = JSON.stringify({ record, digest: hash(body) }, null, 2) + "\n";
    // An interruption leaves no record or the complete one, never a part of it.
    const file = join(dir, `${presentationId}.json`);
    if (lstatSync(file, { throwIfNoEntry: false })) throw Object.assign(Error('presentation_record_exists'), { code: 'EEXIST' });
    atomicWrite(file, envelope, { checkpoint: stage => checkpoint('presentation_record_' + stage) });
    const after = directory(dir);
    if (after.dev !== identity.dev || after.ino !== identity.ino) throw new Error("presentation_path_invalid");
    const fresh = binding(root, input, evaluateGateCheck);
    if (JSON.stringify(fresh) !== JSON.stringify(prepared)) throw new Error("presentation_state_changed");
    return Object.freeze({ ...record, ...(record.candidate_revision ? { document_version: record.candidate_revision.document_version }
      : presentedDocumentVersionFields(root, current.content, gate, record.artefact_digest)),
      schema_version: "1", outcome: "prepared", text, summary, companion_text: companion, record_digest: hash(body),
      next_action: "Show text verbatim before waiting for a deliberate response. Pass this presentation_id to run-approve only for that response." });
  } catch (error) {
    return rejected(runId, effectStarted ? 'presentation_recovery_required' : error.code ?? error.message,
      { recovery: error.recovery ?? recovery, ...(effectStarted ? { detail: error.code ?? error.message } : {}) });
  }
}

function readPresentationEnvelope(root, runId, presentationId) {
    const dir = join(checkedRunDirectory(root, runId), 'control', 'presentations');
    directory(dir);
    const path = join(dir, `${presentationId}.json`);
    const stat = lstatSync(path);
    if (stat.isSymbolicLink() || !stat.isFile() || stat.size > 262144) throw new Error("presentation_path_invalid");
    const fd = openSync(path, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
    let envelope;
    try {
      const actual = fstatSync(fd);
      if (!actual.isFile() || actual.dev !== stat.dev || actual.ino !== stat.ino || actual.size > 262144) throw new Error("presentation_path_invalid");
      envelope = JSON.parse(readBoundedSnapshot(fd, actual, 262144).toString('utf8'));
    } finally { closeSync(fd); }
    return envelope;
}

export function validateRunPresentationRecord(root, { runId, gate, revisionId, presentationId }) {
  if (!UUID.test(presentationId ?? "")) return { reason: "presentation_required", recovery };
  try {
    return validateRunPresentationEnvelope(readPresentationEnvelope(root, runId, presentationId), { runId, gate, revisionId, presentationId });
  } catch (error) {
    return withReadCause({ reason: error.code === "ENOENT" ? "presentation_missing" : error.message, recovery: error.recovery ?? recovery }, error);
  }
}

export const PRESENTATION_CATALOG_LIMITS = Object.freeze({ page_candidates: 16, record_files: 256, record_bytes: 1048576, directory_entries: 1024 });

// The document of a damaged or missing record may already have been shown.
function storedRevisionHeading(path, id) {
  const file = join(path, id + '.document');
  if (!lstatSync(file, { throwIfNoEntry: false })?.isFile()) return null;
  const fd = openSync(file, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
  try {
    const head = Buffer.alloc(64);
    // A changed encoding mark or line end leaves the stated number readable.
    return revisionHeading(head.toString('utf8', 0, readSync(fd, head, 0, head.length, 0)).replace(/^\uFEFF/u, ''));
  } finally { closeSync(fd); }
}

const REVISION_GATES = ['UR', 'PRD', 'SD', 'TP'];

function storedText(path, id, kind, limit) {
  const file = join(path, id + '.' + kind), stat = lstatSync(file, { throwIfNoEntry: false });
  if (!stat?.isFile() || stat.size > limit) return null;
  const fd = openSync(file, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
  try { return readBoundedSnapshot(fd, fstatSync(fd), limit).toString('utf8'); } finally { closeSync(fd); }
}

// The proposal stored for a revision names its gate even without a record.
function storedProposalGate(path, id) {
  try {
    const gate = JSON.parse(storedText(path, id, 'candidate', 1048576))?.sourceGate;
    return REVISION_GATES.includes(gate) ? gate : null;
  } catch (error) {
    if (error instanceof SyntaxError) return null;
    throw error;
  }
}

// A changed or cut record proves nothing, but it can still show that it belongs
// to a revision, and a number it still states may have been used.
function storedRecordStatement(path, id) {
  const text = storedText(path, id, 'json', 262144) ?? '';
  const version = /"document_version"\s*:\s*([1-9][0-9]{0,5})(?=[\s,}])/u.exec(text);
  if (!version && !text.includes('"candidate_revision"')) return null;
  // Truncation changes mtime, even when the record still names its original
  // presentation and creation time. Never use another presentation's timestamp.
  const owner = /"presentation_id"\s*:\s*"([^"]+)"/u.exec(text)?.[1];
  const created = /"created_at"\s*:\s*"([^"]+)"/u.exec(text)?.[1];
  const time = Date.parse(created);
  const since = owner === id && Number.isFinite(time) && new Date(time).toISOString() === created ? time : Infinity;
  return { gate: /"gate"\s*:\s*"(UR|PRD|SD|TP)"/u.exec(text)?.[1], document_version: Number(version?.[1] ?? 0), since };
}

// An in-place cut changes the last write but normally preserves file creation.
// Ignore unavailable birth times. A bulk copy can retime the whole directory.
function storedTimes(path, id, kinds) {
  const files = [...kinds].map(kind => lstatSync(join(path, id + '.' + kind)));
  return { modified: Math.min(...files.map(file => file.mtimeMs)),
    born: Math.min(...files.map(file => file.birthtimeMs > 0 ? file.birthtimeMs : Infinity)) };
}

// The published envelope owns this ordinal, including after an abandoned edit.
// The caller holds the Run lock when allocating the next occurrence.
// A damaged or missing record proves nothing and blocks nothing: it is skipped,
// but its place and its version are never given out again while any file of that
// revision remains. Every new version is higher than all before it. A revision
// with an unreadable number is therefore covered by any later intact record. This
// relies on the clock: a wrong time can hide a loss or skip further numbers.
// Without one it is counted, as it can have used the next higher number.
function candidatePresentations(root, runId, gate, excludeId) {
  const path = join(checkedRunDirectory(root, runId), 'control', 'presentations');
  let latest = null, damaged = 0, known = 0, recorded = 0, entries = 0, bytes = 0, entry;
  const sequences = new Set(), versions = new Set(), stored = new Map(), lost = [];
  let published = 0;
  // Count each uncovered loss once from the last intact allocation. A surviving
  // heading is a separate lower bound, not a new starting point for the count.
  // Editing a remaining file can reorder losses without changing their number.
  const highestUsed = base => {
    const occupied = new Set(versions);
    const uncovered = lost.filter(({ modified, born, since, stated }) => {
      // Only a separate, later edit can be dated by the earlier file birth.
      // Files retimed together with the intact record stay ambiguous.
      const covered = modified < recorded || since < recorded || (modified > published && born < recorded);
      if (covered) { occupied.add(stated); return false; }
      return true;
    });
    let remaining = uncovered.length;
    for (const { stated } of uncovered) {
      // A surviving older number can fill one vacant position below the
      // intact record. Duplicate or conflicting statements cannot share it.
      if (stated > 1 && stated < known && !occupied.has(stated)) {
        occupied.add(stated);
        remaining--;
      }
    }
    return Math.max(Math.max(base, known) + remaining, ...lost.map(row => row.stated));
  };
  const result = () => ({ latest, damaged, highestUsed });
  if (!existsSync(path)) return result();
  directory(path);
  const dir = opendirSync(path);
  try {
    while ((entry = dir.readSync())) {
      if (++entries > PRESENTATION_CATALOG_LIMITS.directory_entries) throw Error('presentation_catalog_directory_limit');
      const [, id, kind] = /^(.+)\.(json|document|candidate|chat)$/u.exec(entry.name) ?? [];
      if (!UUID.test(id ?? '') || id === excludeId) continue;
      if (!stored.has(id)) stored.set(id, new Set());
      stored.get(id).add(kind);
    }
  } finally { dir.closeSync(); }
  for (const [id, kinds] of stored) {
    let envelope, stat;
    if (kinds.has('json')) {
      stat = lstatSync(join(path, id + '.json'));
      bytes += stat.size;
      if (bytes > PRESENTATION_CATALOG_LIMITS.record_bytes) throw Error('presentation_catalog_byte_limit');
      try { envelope = readPresentationEnvelope(root, runId, id); }
      catch (error) {
        // Only the content can be damaged. A failed or concurrent read is reported.
        if (error.syscall || error.message === 'presentation_state_changed') throw error;
      }
    }
    const record = envelope?.record;
    if (validateRunPresentationEnvelope(envelope, { runId, gate: record?.gate, presentationId: id, revisionId: record?.revision_id }).reason) {
      const heading = storedRevisionHeading(path, id), stated = heading ? null : storedRecordStatement(path, id);
      // Ordinary decision cards have neither a proposal nor a delivery mark.
      const revision = heading || stated || record?.candidate_revision || kinds.has('candidate') || kinds.has('chat');
      if (!revision && !kinds.has('json')) continue;
      // Without a readable gate the remains may belong to this gate and count.
      const owner = heading?.gate ?? storedProposalGate(path, id) ?? stated?.gate ?? REVISION_GATES.find(name => name === record?.gate);
      if (owner && owner !== gate || record && !revision) continue;
      damaged++;
      if (revision) lost.push({ ...storedTimes(path, id, kinds), since: stated?.since ?? Infinity,
        stated: heading?.document_version ?? stated?.document_version ?? 0 });
      continue;
    }
    if (!record.candidate_revision || record.gate !== gate) continue;
    if (sequences.has(record.candidate_revision.sequence)) throw Error('presentation_binding_invalid');
    sequences.add(record.candidate_revision.sequence);
    versions.add(record.candidate_revision.document_version);
    known = Math.max(known, record.candidate_revision.document_version);
    if (Date.parse(record.created_at) >= recorded) {
      recorded = Date.parse(record.created_at);
      published = stat.mtimeMs;
    }
    if (!latest || latest.record.candidate_revision.sequence < record.candidate_revision.sequence) latest = envelope;
  }
  return result();
}
export const latestCandidatePresentation = (root, runId, gate) => candidatePresentations(root, runId, gate).latest;

export function readRevisionCapsule(root, record) {
  const dir = join(checkedRunDirectory(root, record.run_id), 'control', 'presentations');
  directory(dir);
  const file = join(dir, record.presentation_id + '.candidate');
  const fd = openSync(file, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
  try {
    const identity = fstatSync(fd);
    if (!identity.isFile() || lstatSync(file).isSymbolicLink()) throw Error('presentation_path_invalid');
    const bytes = readBoundedSnapshot(fd, identity, 1048576);
    if (hash(bytes) !== record.candidate_revision.bundle_digest) throw Error('revision_capsule_changed');
    return JSON.parse(bytes.toString('utf8'));
  } finally { closeSync(fd); }
}

// A durable mark for the final chat fragment binds the exact presentation
// that was delivered. Preparing, browsing, or opening the Companion cannot set it.
export function revisionChatDelivery(root, record, { publish = false } = {}) {
  const dir = join(checkedRunDirectory(root, record.run_id), 'control', 'presentations');
  directory(dir);
  const file = join(dir, record.presentation_id + '.chat');
  const receipt = JSON.stringify({ presentation_id: record.presentation_id, revision_id: record.revision_id,
    document_digest: record.document_digest, review_digest: record.candidate_revision.review_digest, bytes: record.document_bytes });
  if (publish && !existsSync(file)) atomicWrite(file, receipt);
  if (!existsSync(file) || lstatSync(file).isSymbolicLink()) return false;
  const fd = openSync(file, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
  try {
    const stat = fstatSync(fd);
    return stat.isFile() && readBoundedSnapshot(fd, stat, 2048).toString('utf8') === receipt;
  } finally { closeSync(fd); }
}

// Discovery is an observation of existing prepared records, never evidence of human
// visibility. Reuse this owner's contained envelope/snapshot readers; no index/cache.
export function readPresentationCatalog(root, { runId, revisionId, targetId, gate, cursor, workingDirectory, targetSource, primaryTarget, language }) {
  const limits = PRESENTATION_CATALOG_LIMITS;
  const base = { schema_version: '1', authorizes: false, binding: { target_id: targetId, run_id: runId, expected_revision_id: revisionId },
    requested_gate: gate ?? null, limits, candidates: [], complete_scan: false, page_complete: false, next_cursor: null };
  const fail = reason => ({ ...base, state: 'unavailable', reason, next_action: reason.includes('cursor') || reason.includes('changed')
    ? 'Refresh the run binding; restart without a catalog cursor. Preserve exact original document bindings.'
    : 'The catalog cannot establish absence or uniqueness. Use an exact known binding or ask the owner to restore availability; never select by recency.' });
  try {
    if (resolveControlCommandTarget(root).target_id !== targetId) return fail('target_binding_mismatch');
    const runDir = checkedRunDirectory(root, runId), run = readRun(root, runId);
    if (run.rejection || run.meta.revision_id !== revisionId || runSealState(root, run.content).status !== 'valid') return fail('operation_binding_stale_or_invalid');
    const path = join(runDir, 'control', 'presentations');
    const identity = stat => [stat.dev, stat.ino, stat.size, stat.mtimeMs, stat.ctimeMs].join(':');
    const parents = [root, join(root, '.agdf'), join(root, '.agdf/control'), join(root, '.agdf/control/runs'), runDir];
    const beforeParents = parents.map(p => identity(directory(p)));
    let before;
    try { before = identity(directory(path)); }
    catch (error) {
      if (error.code !== 'ENOENT' || cursor !== undefined) return fail('presentation_catalog_unavailable');
      if (readRun(root, runId).content !== run.content || parents.some((p, i) => identity(directory(p)) !== beforeParents[i]) || existsSync(path)) return fail('presentation_catalog_changed');
      return { ...base, state: 'none', reason: null, complete_scan: true, page_complete: true, total_candidates: 0, next_action: 'Report no prepared document. Preparation is separate; do not prepare during this read.' };
    }
    const ids = [], dir = opendirSync(path);
    let entries = 0, entry;
    try {
      while ((entry = dir.readSync())) {
        if (++entries > limits.directory_entries) return fail('presentation_catalog_directory_limit');
        if (!entry.name.endsWith('.json') || !UUID.test(entry.name.slice(0, -5))) continue;
        ids.push(entry.name.slice(0, -5));
        if (ids.length > limits.record_files) return fail('presentation_catalog_record_limit');
      }
    } finally { dir.closeSync(); }
    ids.sort();
    const candidates = [], records = [], observedFiles = [], latestRevision = new Map(), revisionIds = new Set();
    let recordBytes = 0;
    for (const id of ids) {
      const stat = lstatSync(join(path, `${id}.json`));
      recordBytes += stat.size;
      if (recordBytes > limits.record_bytes) return fail('presentation_catalog_byte_limit');
      const envelope = readPresentationEnvelope(root, runId, id), record = envelope?.record;
      if (!record || !APPROVAL_GATES.includes(record.gate) || !DISCOVERABLE_UUID.test(id)
        || !DISCOVERABLE_UUID.test(record.revision_id ?? '')) return fail('presentation_binding_invalid');
      const checked = validateRunPresentationEnvelope(envelope, { runId, gate: record.gate, revisionId: record.revision_id, presentationId: id });
      if (checked.reason) return fail(checked.reason);
      // Old records without snapshots cannot establish a complete readable catalog.
      if (resolutionRecordVersion(record) !== 7) return fail('presentation_document_snapshot_unavailable');
      const documentPath = join(path, `${id}.document`), documentStat = lstatSync(documentPath);
      new TextDecoder('utf-8', { fatal: true }).decode(readDocumentSnapshot(root, record));
      observedFiles.push([join(path, `${id}.json`), identity(stat)], [documentPath, identity(documentStat)]);
      if (identity(lstatSync(join(path, `${id}.json`))) !== identity(stat)) return fail('presentation_catalog_changed');
      records.push([id, checked.digest]);
      if (gate !== undefined && record.gate !== gate) continue;
      if (record.candidate_revision && record.revision_id === revisionId) {
        revisionIds.add(id);
        const prior = latestRevision.get(record.gate);
        if (!prior || prior.sequence < record.candidate_revision.sequence)
          latestRevision.set(record.gate, { id, sequence: record.candidate_revision.sequence });
      }
      candidates.push({ presentation_id: id, gate: record.gate, original_revision_id: record.revision_id,
        prepared_status: 'prepared', applicability: record.revision_id === revisionId ? 'current' : 'historical',
        content_digest: record.document_digest, document_language: record.document_language, total_bytes: record.document_bytes,
        read_arguments: { operation: 'presentation-document', presentation_language: language, working_directory: workingDirectory,
          target_source: targetSource, primary_target: primaryTarget, target_id: targetId, run_id: runId, gate: record.gate,
          expected_revision_id: record.revision_id, presentation_id: id } });
    }
    for (const candidate of candidates) {
      if (revisionIds.has(candidate.presentation_id) && latestRevision.get(candidate.gate)?.id !== candidate.presentation_id)
        candidate.applicability = 'historical';
    }
    const prefix = `${hash(JSON.stringify(['agdf-presentation-catalog/1', targetId, runId, revisionId, 'agdf_prepare/presentation.prepare', gate ?? null, records])).slice(7)}:`;
    if (cursor !== undefined && (typeof cursor !== 'string' || !cursor.startsWith(prefix) || !/^(0|[1-9][0-9]{0,6})$/u.test(cursor.slice(prefix.length)))) return fail('presentation_catalog_cursor_invalid');
    const offset = cursor === undefined ? 0 : Number(cursor.slice(prefix.length));
    if (offset % limits.page_candidates !== 0 || offset >= candidates.length && (offset !== 0 || cursor !== undefined)) return fail('presentation_catalog_cursor_invalid');
    const fresh = readRun(root, runId);
    if (fresh.rejection || fresh.content !== run.content || observedFiles.some(([p, stat]) => identity(lstatSync(p)) !== stat) || identity(directory(path)) !== before
      || parents.some((p, i) => identity(directory(p)) !== beforeParents[i])) return fail('presentation_catalog_changed');
    const end = Math.min(offset + limits.page_candidates, candidates.length);
    return { ...base, state: candidates.length === 0 ? 'none' : candidates.length === 1 ? 'unique' : 'ambiguous', reason: null,
      complete_scan: true, page_complete: end === candidates.length, total_candidates: candidates.length,
      candidates: candidates.slice(offset, end), next_cursor: end < candidates.length ? `${prefix}${end}` : null,
      next_action: candidates.length === 0 ? 'Report no prepared document; never create a replacement.' : candidates.length === 1
        ? 'Use exact read_arguments; follow every document next_cursor.'
        : 'Ask for record selection. Use next_cursor for more candidates; a partial page never proves uniqueness.' };
  } catch { return fail('presentation_catalog_unavailable'); }
}

export function validateRunPresentation(root, input, { evaluateGateCheck }) {
  const envelope = validateRunPresentationRecord(root, input);
  if (envelope.reason) return envelope;
  try {
    if (resolutionRecordVersion(envelope.record) === 7) readDocumentSnapshot(root, envelope.record);
    const revision = envelope.record.candidate_revision;
    if (revision && latestCandidatePresentation(root, input.runId, input.gate)?.record.presentation_id !== input.presentationId)
      throw Error('revision_presentation_superseded');
    const candidateRevision = revision && readRevisionCapsule(root, envelope.record);
    if (resolutionRecordVersion(envelope.record) === 7 && envelope.record.preview_review)
      validateCurrentPreviewRecord(root, envelope.record, { candidateContent: candidateRevision?.candidate.content });
    const fresh = binding(root, { ...input, language: envelope.record.presentation_language, candidateRevision }, evaluateGateCheck);
    if (Object.entries(fresh).some(([key, value]) => !['text', 'summary', 'companion_text', 'document_content', 'preview_content', 'capsule'].includes(key)
      && (['qa_acceptance', 'preview_review', 'candidate_revision'].includes(key) ? JSON.stringify(envelope.record[key]) !== JSON.stringify(value) : envelope.record[key] !== value))) throw new Error("presentation_state_changed");
    return { presentationId: envelope.presentationId, digest: envelope.digest };
  } catch (error) {
    return withReadCause({ reason: error.code === "ENOENT" ? "presentation_missing" : error.message, recovery: error.recovery ?? recovery }, error);
  }
}

export function readDocumentSnapshot(root, record) {
  const dir = join(checkedRunDirectory(root, record.run_id), 'control', 'presentations'); directory(dir);
  const path = join(dir, `${record.presentation_id}.document`), stat = lstatSync(path);
  if (stat.isSymbolicLink() || !stat.isFile() || stat.size !== record.document_bytes) throw Error('presentation_document_invalid');
  const fd = openSync(path, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
  let bytes;
  try {
    const actual = fstatSync(fd);
    if (!actual.isFile() || actual.ino !== stat.ino || actual.dev !== stat.dev || actual.size !== record.document_bytes) throw Error('presentation_document_invalid');
    bytes = readBoundedSnapshot(fd, actual, presentationByteLimit(record));
  } finally { closeSync(fd); }
  if (bytes.length !== record.document_bytes || hash(bytes) !== record.document_digest) throw Error('presentation_document_digest_mismatch');
  return bytes;
}

function readBoundedSnapshot(fd, before, maximum) {
  if (before.size > maximum) throw Error('presentation_path_invalid');
  const bytes = Buffer.alloc(before.size + 1);
  let size = 0, count;
  while (size < bytes.length && (count = readSync(fd, bytes, size, bytes.length - size, size)) > 0) size += count;
  const after = fstatSync(fd);
  if (size !== before.size || after.size !== before.size || after.mtimeMs !== before.mtimeMs || after.ctimeMs !== before.ctimeMs) throw Error('presentation_state_changed');
  return bytes.subarray(0, size);
}

export function readPresentationDocument(root, { runId, gate, revisionId, presentationId, targetId, cursor }) {
  const fail = reason => ({ available: false, reason, authorizes: false });
  try {
    if (resolveControlCommandTarget(root).target_id !== targetId) return fail('target_binding_mismatch');
    const checked = validateRunPresentationRecord(root, { runId, gate, revisionId, presentationId });
    if (checked.reason) return fail(checked.reason);
    const record = checked.record;
    if (resolutionRecordVersion(record) !== 7) return fail('presentation_document_snapshot_unavailable');
    const bytes = readDocumentSnapshot(root, record);
    // Cursor is bound to this immutable record; offsets always end on UTF-8 boundaries.
    const prefix = `${checked.digest.slice(7)}:`;
    if (cursor !== undefined && (typeof cursor !== 'string' || !cursor.startsWith(prefix)
      || !/^(0|[1-9][0-9]*)$/u.test(cursor.slice(prefix.length)))) return fail('presentation_document_cursor_invalid');
    const start = cursor === undefined ? 0 : Number(cursor.slice(prefix.length));
    if (!Number.isSafeInteger(start) || start < 0 || start >= bytes.length || (bytes[start] & 0xc0) === 0x80) return fail('presentation_document_cursor_invalid');
    // Keep a full text page small enough for a model to transmit before reading
    // the next one. The existing digest/offset cursor and UTF-8 checks still own
    // continuity; previously issued larger-page cursors remain readable.
    let end = Math.min(start + 8192, bytes.length);
    while (end < bytes.length && (bytes[end] & 0xc0) === 0x80) --end;
    const content = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes.subarray(start, end));
    const currentRun = readRun(root, runId);
    const applicability = currentRun.rejection ? 'unknown'
      : currentRun.meta.revision_id !== record.revision_id ? 'historical'
      : record.candidate_revision && latestCandidatePresentation(root, runId, gate)?.record.presentation_id !== presentationId ? 'historical'
      : runSealState(root, currentRun.content).status === 'valid' ? 'current' : 'unknown';
    return { available: true, target_id: targetId, run_id: runId, gate, revision_id: revisionId,
      presentation_id: presentationId, applicability, presentation_digest: checked.digest, content_digest: record.document_digest,
      presentation_language: record.presentation_language, document_language: record.document_language, content, byte_start: start, byte_end: end,
      total_bytes: bytes.length, complete: end === bytes.length, next_cursor: end === bytes.length ? null : `${prefix}${end}`,
      authorizes: false };
  } catch (error) { return fail(error.message?.startsWith('presentation_document_') ? error.message : 'presentation_document_unavailable'); }
}

// Same exact presentation selectors as the document reader; no path input.
// This returns untrusted illustrative HTML for an isolated viewer, never parent DOM.
export function readPresentationPreview(root, { runId, gate, revisionId, presentationId, targetId, cursor }) {
  const fail = reason => ({ available: false, reason, authorizes: false });
  try {
    if (resolveControlCommandTarget(root).target_id !== targetId) return fail('target_binding_mismatch');
    const checked = validateRunPresentationRecord(root, { runId, gate, revisionId, presentationId });
    if (checked.reason) return fail(checked.reason);
    if (!(resolutionRecordVersion(checked.record) === 7 && checked.record.preview_review)) return fail('preview_unavailable');
    const bytes = readPreviewSnapshot(root, checked.record), token = `${checked.digest.slice(7)}:`;
    if (cursor !== undefined && (typeof cursor !== 'string' || !cursor.startsWith(token) || !/^(0|[1-9][0-9]*)$/u.test(cursor.slice(token.length)))) return fail('preview_cursor_invalid');
    const start = cursor === undefined ? 0 : Number(cursor.slice(token.length));
    if (!Number.isSafeInteger(start) || start < 0 || start >= bytes.length || (bytes[start] & 0xc0) === 0x80) return fail('preview_cursor_invalid');
    let end = Math.min(start + 32768, bytes.length);
    while (end < bytes.length && (bytes[end] & 0xc0) === 0x80) --end;
    const content = new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(start, end));
    const run = readRun(root, runId);
    let applicability = run.rejection ? 'unknown' : run.meta.revision_id !== revisionId ? 'historical'
      : runSealState(root, run.content).status === 'valid' ? 'current' : 'unknown';
    if (applicability === 'current') {
      try {
        const record = checked.record;
        if (record.candidate_revision && latestCandidatePresentation(root, runId, gate)?.record.presentation_id !== presentationId) applicability = 'historical';
        else validateCurrentPreviewRecord(root, record, { candidateContent: record.candidate_revision ? readRevisionCapsule(root, record).candidate.content : undefined });
      } catch { applicability = 'stale'; }
    }
    return { available: true, target_id: targetId, run_id: runId, gate, revision_id: revisionId, presentation_id: presentationId,
      applicability, presentation_digest: checked.digest, content_digest: checked.record.preview_review.rendered_digest,
      version: checked.record.preview_review.descriptor.version, content, byte_start: start, byte_end: end, total_bytes: bytes.length,
      complete: end === bytes.length, next_cursor: end === bytes.length ? null : `${token}${end}`, format: 'isolated_html', authorizes: false };
  } catch (error) { return fail(error.message.startsWith('preview_') ? error.message : 'preview_unavailable'); }
}
