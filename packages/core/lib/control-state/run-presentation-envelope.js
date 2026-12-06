import { resolutionRecord } from './input-resolution.js';
import { digest as hash, exactObject, DIGEST_PATTERN } from './approval-command-contract.js';
import { validPreviewSnapshot } from './preview-snapshot.js';
import { REVISION_ID_PATTERN } from './run-identity.js';
export const PRESENTATION_RECORD_VERSION = 7;
// A revision combines two bounded sources, quoted removed lines and the impact summary.
export const REVISION_PRESENTATION_BYTES = 786432;
export const presentationByteLimit = record => record.candidate_revision ? REVISION_PRESENTATION_BYTES : 131072;
export function isPresentationDocumentPath(path, runId) {
  const prefix = '.agdf/control/runs/' + runId + '/control/presentations/';
  return typeof path === 'string' && path.startsWith(prefix) && path.endsWith('.document')
    && REVISION_ID_PATTERN.test(path.slice(prefix.length, -'.document'.length));
}
export { REVISION_ID_PATTERN as PRESENTATION_ID_PATTERN } from './run-identity.js';
export const PRESENTATION_RECOVERY = 'Run run-present for the current run/gate/revision, show its exact presentation, then wait for a NEW deliberate user response. Never bind an earlier reply retroactively.';
export function validateRunPresentationEnvelope(envelope, { runId, gate, revisionId, presentationId }) {
  const invalid = () => ({ reason: 'presentation_binding_invalid', recovery: PRESENTATION_RECOVERY });
  const record = resolutionRecord(envelope?.record);
  if (!record || !exactObject(envelope, ['record', 'digest']) || record.schema_version !== PRESENTATION_RECORD_VERSION
    || !exactObject(record, ['schema_version', 'presentation_id', 'operation_id', 'request_digest', 'created_at', 'run_id', 'gate', 'revision_id',
      'content_digest', 'artefact_digest', 'summary_digest', 'presentation_language', 'presentation_digest',
      'document_digest', 'document_bytes', 'document_language', ...(record.qa_acceptance ? ['qa_acceptance'] : []), ...(record.preview_review ? ['preview_review'] : []),
      ...(record.candidate_revision ? ['candidate_revision'] : [])])
    || record.presentation_id !== presentationId || record.operation_id !== presentationId || !REVISION_ID_PATTERN.test(presentationId ?? '')
    || record.run_id !== runId || record.gate !== gate || record.revision_id !== revisionId
    || ![record.request_digest, record.content_digest, record.summary_digest, record.presentation_digest, record.document_digest].every(value => DIGEST_PATTERN.test(value ?? ''))
    || !DIGEST_PATTERN.test(record.artefact_digest ?? '')
    || envelope.digest !== hash(JSON.stringify(envelope.record)) || !Number.isFinite(Date.parse(record.created_at))
    || !/^[a-z]{2}(?:-[A-Za-z0-9]{2,8})*$/u.test(record.document_language ?? '')
    || typeof record.presentation_language !== 'string' || !record.presentation_language
    || !Number.isInteger(record.document_bytes) || record.document_bytes < 1 || record.document_bytes > presentationByteLimit(record)
    || record.presentation_digest !== record.document_digest) return invalid();
  if (record.qa_acceptance && (gate !== 'QA' || !exactObject(record.qa_acceptance, ['kind', 'digest'])
    || record.qa_acceptance.kind !== 'accepted_with_deviations' || !DIGEST_PATTERN.test(record.qa_acceptance.digest ?? ''))) return invalid();
  if (record.preview_review && (gate !== 'PRD' || !validPreviewSnapshot(record.preview_review, runId, presentationId))) return invalid();
  if (record.candidate_revision) {
    const r = record.candidate_revision;
    if (!['UR', 'PRD', 'SD', 'TP'].includes(gate) || record.qa_acceptance
      || !exactObject(r, ['proposal_id', 'review_digest', 'base_digest', 'content_digest', 'source_digest', 'bundle_digest', 'sequence', 'document_version'])
      || !REVISION_ID_PATTERN.test(r.proposal_id ?? '') || r.proposal_id === presentationId
      || ![r.review_digest, r.base_digest, r.content_digest, r.source_digest, r.bundle_digest].every(value => DIGEST_PATTERN.test(value ?? ''))
      || ![r.sequence, r.document_version].every(n => Number.isSafeInteger(n) && n > 0) || r.content_digest !== record.artefact_digest) return invalid();
  }
  return { presentationId, digest: envelope.digest, record: envelope.record };
}
