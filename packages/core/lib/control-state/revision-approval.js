import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { canonicalJson, COOPERATIVE_ASSURANCE, digest } from './approval-command-contract.js';
import { appendSourceRevision, revisionHistoryPrefix } from './run-source-revisions.js';
import { prepareSourceRevision } from './run-revision.js';
import { readRevisionCapsule, revisionChatDelivery, validateRunPresentation, validateRunPresentationRecord, latestCandidatePresentation } from './run-presentation.js';
import { validateGateApprovalResponse } from './gate-approval-validator.js';
import { bindInputResolution } from './input-resolution.js';
import { appendArtefactBinding, ARTEFACT_BINDING_VERSION, readArtefactBindings } from './artefact-bindings.js';
import { appendEvidenceBinding, EVIDENCE_PREREQUISITES, evidenceSourceSetDigest } from './evidence-bindings.js';
import { relationshipForGate } from '../control-evaluation/delivery-relationships.js';
import { runDocumentPath } from './run-identity.js';
import { prepareOwnedOutput, INTERNAL_STEP_FILES } from './run-owned-outputs.js';
import { canonicalRunText } from './run-seal.js';
import { projectUrObjective, replaceFirstScalar, replaceSectionScalar } from './run-state-edits.js';
import { prepareRunContentState } from '../control-evaluation/run-state.js';
import { decisionMaterial } from './presentation-decision.js';
import { transitionDecisionForRunState } from '../control-evaluation/gate-policy.js';
import { readAuthoredContent } from '../control-evaluation/report-decision.js';
import { PRESENTATION_RECOVERY } from './run-presentation-envelope.js';

// A refusal names a stable reason. An error without one, or with a failed system
// call behind it, says nothing about the decision.
export function revisionApprovalRefusal(error, gate) {
  const reason = error.revision_reason ?? (!error.syscall && /^[A-Za-z][A-Za-z0-9_]*$/u.test(error.message) ? error.message : null);
  return reason && { reason, recovery: error.recovery && error.recovery !== PRESENTATION_RECOVERY ? error.recovery
    : `The previous approval still applies. If the revised version, its sources or the Run changed, prepare and deliver the revised version again. Then obtain a NEW deliberate reply with exactly "Approval: ${gate}"; never rebind an earlier reply.` };
}

// Called only under the approval owner's Run lock. Compose the ordinary source,
// evidence and approval records from the same material before publishing any file.
export function prepareReplacementApproval(root, run, command, presented, context, packageVersion, resultingId) {
  const { record } = presented;
  const gate = command.gate, runId = command.run_id, version = record.candidate_revision;
  const identity = { runId, revisionId: command.expected_revision_id, presentationId: command.presentation_id, gate };
  const reply = validateGateApprovalResponse({ response: command.response, responseOrigin: 'deliberate_user_input',
    expectedApproval: 'Approval: ' + gate, expectedRunId: runId, currentRunId: run.meta.run_id, expectedGate: gate, currentGate: record.gate,
    expectedRevisionId: record.revision_id, currentRevisionId: run.meta.revision_id, durableArtefactReady: revisionChatDelivery(root, record) });
  if (!reply.accepted) throw Error(reply.reason);
  // The validator accepts surrounding whitespace, as the ordinary approval path
  // does. Records hold the exact approval formula, never the raw reply.
  const approval = 'Approval: ' + gate;
  const current = validateRunPresentation(root, identity, {});
  if (current.cause) throw current.cause;
  if (current.reason || current.digest !== presented.digest)
    throw Object.assign(Error(current.reason ?? 'revision_preview_stale'), { recovery: current.recovery });
  const capsule = readRevisionCapsule(root, record);
  const work = prepareSourceRevision(root, { ...capsule, commandContext: context });
  const { proposal, state } = work;
  const revision = Number(run.meta.revision) + 1;
  const producer = { contract: 'run-command/1', package_version: packageVersion };
  const target = runDocumentPath(runId, gate + '.md');
  const outputs = [prepareOwnedOutput(root, runId, target, capsule.candidate.content)];
  const proposedArtefacts = new Map([[target, capsule.candidate]]);
  const evidence = [];
  let next = run.content, binding;
  const addEvidence = (step, path, material) => {
    const sources = EVIDENCE_PREREQUISITES[step].map(type => {
      const old = state.artefacts.get(type);
      const renewed = proposedArtefacts.get(runDocumentPath(runId, INTERNAL_STEP_FILES[type] ?? type + '.md'));
      const sourcePath = renewed ? runDocumentPath(runId, INTERNAL_STEP_FILES[type] ?? type + '.md') : old.path;
      return { type, path: sourcePath, digest: renewed?.digest ?? digest(canonicalRunText(readFileSync(join(root, sourcePath), 'utf8'))),
        status: renewed ? 'done' : old.status };
    });
    const row = { schema_version: '1', run_id: runId, operation_id: randomUUID(), action: 'source_revision.approve',
      step, report: { path, digest: material.digest }, sources, source_set_digest: evidenceSourceSetDigest(sources), producer, assurance: COOPERATIVE_ASSURANCE };
    next = appendEvidenceBinding(next, row);
    evidence.push(row);
  };
  if (gate === 'UR') {
    addEvidence('ur', target, capsule.candidate);
    next = projectUrObjective(replaceFirstScalar(next, 'mode', 'undecided'), capsule.candidate.content);
    next = replaceSectionScalar(next, 'Mode/Slice Decision', 'scope_reason', 'Renewed UR requires a fresh analytical route');
    next = replaceSectionScalar(next, 'Mode/Slice Decision', 'evidence', revisionHistoryPrefix(runId, proposal.operation_id) + 'manifest.json');
  } else {
    for (const type of ['Brownfield Review', 'UX Intent Definition']) {
      const material = capsule.reviews[type];
      if (!material) continue;
      const path = runDocumentPath(runId, INTERNAL_STEP_FILES[type]);
      addEvidence(type === 'Brownfield Review' ? 'route' : type, path, material);
      outputs.push(prepareOwnedOutput(root, runId, path, material.content));
      proposedArtefacts.set(path, material);
      if (type === 'Brownfield Review') {
        next = replaceSectionScalar(next, 'Mode/Slice Decision', 'evidence', path);
        const reason = readAuthoredContent(material.content, 'brownfield_mode')?.scope_reason;
        if (reason) next = replaceSectionScalar(next, 'Mode/Slice Decision', 'scope_reason', reason);
      }
    }
    const { from, relationship, to } = relationshipForGate(gate);
    const prior = readArtefactBindings(run.content).latest.find(b => b.destination.type === gate);
    binding = bindInputResolution({ schema_version: ARTEFACT_BINDING_VERSION, binding_id: randomUUID(), run_id: runId,
      target_id: command.target_id, relationship: { from, relationship, to }, source: proposal.sources.find(row => row.type === to),
      destination: { type: gate, path: target, digest: capsule.candidate.digest, status: 'draft' },
      review: { reviewer: proposal.impact_assessment.reviewer, reviewed: true }, origin: 'reviewed_mapping', supersedes: prior?.binding_id ?? null,
      operation: { id: randomUUID(), request_digest: context.request_digest, previous_revision_id: record.revision_id, resulting_revision_id: resultingId, revision } });
    next = appendArtefactBinding(next, binding);
  }
  const source = bindInputResolution({ schema_version: '5', operation_id: proposal.operation_id, target_id: command.target_id,
    run_id: runId, source_gate: gate, request_digest: work.requestDigest, preview_digest: work.previewDigest,
    previous_revision_id: record.revision_id, resulting_revision_id: resultingId, revision,
    invalidated_bindings: work.preview.impact.invalidated_bindings, analyses: proposal.impact_assessment.analyses, retained_sources: proposal.impact_assessment.upstream,
    archive: { path: revisionHistoryPrefix(runId, proposal.operation_id) + 'manifest.json', digest: work.history.digest },
    reason: proposal.reason, command_digest: context.request_digest, confirmation_digest: digest(approval),
    proposal_reference: capsule.proposalBinding, producer, assurance: COOPERATIVE_ASSURANCE, policy_version: 2, initiating_phase: proposal.initiating_phase,
    impact_digest: digest(canonicalJson(work.preview.impact)), quality_digest: digest(canonicalJson(proposal.quality_assessment)),
    replacement: { approval_id: command.operation_id, presentation_id: command.presentation_id, presentation_digest: presented.digest,
      review_digest: version.review_digest, source_digest: version.source_digest, content_digest: version.content_digest,
      document_version: version.document_version, binding_id: binding?.binding_id ?? null, evidence: evidence.map(row => row.operation_id) } });
  next = appendSourceRevision(next, source);
  const readArtefact = path => proposedArtefacts.get(path)?.content ?? readFileSync(join(root, path),'utf8');
  const material = decisionMaterial(root, state, gate, { readArtefact });
  if (!material.available || material.sources.at(-1)?.digest !== version.source_digest) throw Error('revision_candidate_binding_invalid');
  const afterState = prepareRunContentState(root, next, run.path, { proposedArtefacts });
  afterState.approvals.set(gate, { status: 'approved', evidence: approval });
  afterState.artefacts.set(gate, { ...afterState.artefacts.get(gate), status: 'approved' });
  const after = transitionDecisionForRunState(afterState);
  return { next, after, digest: version.source_digest, material, presentation: presented, outputs, history: work.history,
    source, binding, evidence, validateBeforeWrite() {
      work.boundProposal?.validate();
      if (validateRunPresentationRecord(root, identity).digest !== presented.digest
        || latestCandidatePresentation(root, runId, gate)?.digest !== presented.digest || !revisionChatDelivery(root, record)
        || outputs.some(row => digest(readFileSync(join(root,row.path))) !== row.next_digest)) throw Error('revision_candidate_binding_invalid');
      readRevisionCapsule(root, record);
    } };
}
