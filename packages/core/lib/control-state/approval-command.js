import { APPROVAL_OPERATION_VERSION } from './approval-operations.js';
import { decidedSourceDigest, documentVersionFields } from './document-version.js';
import { bindInputResolution } from './input-resolution.js';
import { assertRunOperationIdentity } from "./run-operation-identity.js";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { prepareGateApproval } from "./run-recording.js";
import { validateRunPresentationRecord } from './run-presentation.js';
import { readRun, endedRunRejection } from "./run-state-edits.js";
import { parseControlState, parseRunState } from "./run-state-parser.js";
import { runSealState } from "./run-seal.js";
import { containedRegularFile, hasSymlinkComponent } from "./contained-file.js";
import { appendApprovalOperation, readApprovalOperations } from "./approval-operations.js";
import { approvalRequestDigest, commandBinding, COOPERATIVE_ASSURANCE, ownDataValue, resolveControlCommandTarget, validateApprovalCommand } from "./approval-command-contract.js";
import { flushRunCommit } from "./run-state-writer.js";
import { withRunMutationLock, writeRunMutationLocked } from "./run-mutation.js";
import { prepareReplacementApproval, revisionApprovalRefusal } from './revision-approval.js';
import { reportReadFailures } from '../control-read/fs.js';
import { commitRunStepLocked } from './run-step-transaction.js';
import { readSourceRevisions } from './run-source-revisions.js';

function sealIsValid(root, content) {
  try { return runSealState(root, content).status === "valid"; } catch { return false; }
}

function observe(root, command, evaluateGateCheck) {
  const run = readRun(root, command.run_id);
  if (run.rejection || !sealIsValid(root, run.content)) return { available: false, reason: run.rejection?.reason ?? "seal_invalid" };
  let report;
  try {
    const presented = validateRunPresentationRecord(root, { runId: command.run_id, gate: command.gate,
      revisionId: command.expected_revision_id, presentationId: command.presentation_id });
    const language = presented.reason ? undefined : presented.record.presentation_language;
    report = evaluateGateCheck(root, { runId: command.run_id, ...(typeof language === 'string' ? { presentationLanguage: language } : {}) });
  } catch { return { available: false, reason: "evaluation_unavailable" }; }
  return { available: true, revision: Number(run.meta.revision), revision_id: run.meta.revision_id,
    approval_status: parseControlState(run.content, { userGates: [command.gate] }).approvals.get(command.gate)?.status ?? "missing",
    lifecycle: run.meta.lifecycle, gate: report.current_gate, status: report.status,
    missing_approval: report.missing_approval, next_allowed_action: report.next_allowed_action,
    blocking_reason: report.blocking_reason ?? null };
}

// Internal dependencies expose I/O checkpoints for deterministic fault/process tests. The public
// facade supplies only canonical policy, Git observations and package metadata, never caller policy.
export function executeApprovalCommand(root, command, { evaluateGateCheck, packageVersion,
  checkpoint = () => {}, flush = flushRunCommit, afterWrite, commandContext } = {}) {
  let target, requestDigest, path, snapshot;
  const result = (outcome, reason = null, receipt = null, details = {}) => Object.freeze({
    schema_version: "1", outcome, reason,
    operation_id: typeof ownDataValue(command, "operation_id") === "string" ? ownDataValue(command, "operation_id") : null, request_digest: requestDigest ?? null,
    binding: command && typeof command === "object" ? commandBinding(command) : null,
    effect: receipt?.effect ?? null, assurance: COOPERATIVE_ASSURANCE,
    current: target ? observe(target.root, command, evaluateGateCheck) : { available: false, reason: "target_unavailable" },
    observations: { commit: receipt ? "canonical_receipt_observed" : "no_receipt_acknowledged",
      durability: ["accepted", "already_applied"].includes(outcome) ? (process.platform === "win32" ? "file_sync_completed_directory_sync_unavailable" : "file_and_directory_sync_completed") : "unconfirmed",
      independent_human_proof: "unavailable" },
    recovery: outcome === "retryable_failure" ? "Retry the identical command with the original operation UUID and payload; do not create a new decision."
      : outcome === "recovery_required" ? "Inspect the canonical run and pending transaction or lock owner before retrying; preserve the original command and do not infer approval."
      : null,
    ...details,
  });
  const invalid = validateApprovalCommand(command);
  if (invalid) return result("rejected", invalid);
  requestDigest = approvalRequestDigest(command);
  const operationContext = commandContext ? { kind: 'approval.record', operation_id: command.operation_id, target_id: command.target_id, request_digest: requestDigest } : undefined;
  try { target = resolveControlCommandTarget(root); } catch { return result("rejected", "target_invalid"); }
  if (target.target_id !== command.target_id) return result("rejected", "target_binding_mismatch");
  const relativePath = `.agdf/control/runs/${command.run_id}/RUN_STATE.md`;
  path = join(target.root, relativePath);
  if (hasSymlinkComponent(target.root, relativePath) || containedRegularFile(target.root, relativePath).status !== "valid") {
    return result("rejected", "run_path_invalid");
  }
  try {
    return withRunMutationLock(target.root, path, () => {
      const run = readRun(target.root, command.run_id);
      if (run.rejection) return result("recovery_required", run.rejection.reason);
      assertRunOperationIdentity(target.root, run, command.operation_id, "approval.record");
      snapshot = run.content;
      if (!sealIsValid(target.root, run.content)) return result("recovery_required", "seal_invalid");
      const operations = readApprovalOperations(run.content);
      const existing = operations.receipts.find((item) => item.operation_id === command.operation_id);
      // Check history before freshness: an acknowledged historical effect grants no current approval.
      if (existing) {
        if (existing.request_digest !== requestDigest || (existing.command_digest ?? null) !== (commandContext?.request_digest ?? null)) return result("rejected", "operation_payload_conflict");
        flush(path);
        const revised = readSourceRevisions(run.content).receipts.some(r => r.replacement?.approval_id === command.operation_id);
        return result("already_applied", null, existing, { ...documentVersionFields(run.content, command.gate,
          decidedSourceDigest(existing.effect.material_sources, command.gate, existing.effect.artefact_digest), existing.effect.revision),
          ...(revised && { source_revision_approved: true }) });
      }
      const ended = endedRunRejection(command.run_id, run.content);
      if (ended) return result("rejected", ended.reason, null, { closure: ended.closure, message: ended.message, next_action: ended.next_action });
      const presented = validateRunPresentationRecord(target.root, { runId: command.run_id, revisionId: command.expected_revision_id,
        gate: command.gate, presentationId: command.presentation_id });
      if (presented.cause) throw presented.cause;
      const candidate = presented.record?.candidate_revision;
      const resultingId = randomUUID();
      let prepared;
      if (candidate) {
        if (!commandContext) return result('rejected', 'revision_command_required');
        try { prepared = reportReadFailures(() => prepareReplacementApproval(target.root, run, command, presented, commandContext, packageVersion, resultingId)); }
        catch (error) {
          const refusal = revisionApprovalRefusal(error, command.gate);
          // The outer handler reports every other error; the same command can be repeated.
          if (!refusal) throw error;
          return result('rejected', refusal.reason, null, { recovery: refusal.recovery });
        }
      } else prepared = prepareGateApproval(target.root, {
        runId: command.run_id, gate: command.gate, revisionId: command.expected_revision_id,
        presentationId: command.presentation_id, response: command.response,
      }, { evaluateGateCheck });
      if (prepared.outcome === "rejected") return result("rejected", prepared.reason, null, {
        recovery: prepared.recovery ?? "Follow current.next_allowed_action. For a changed binding, prepare the current presentation and obtain a NEW deliberate reply; never rebind an earlier reply.",
      });
      const receipt = bindInputResolution({
        schema_version: APPROVAL_OPERATION_VERSION, action: command.action, operation_id: command.operation_id,
        request_digest: requestDigest, command_digest: commandContext?.request_digest ?? null, binding: commandBinding(command), assurance: COOPERATIVE_ASSURANCE,
        created_at: new Date().toISOString(), producer: { contract: "approval-service/1", package_version: packageVersion },
        effect: { previous_revision_id: command.expected_revision_id, resulting_revision_id: resultingId,
          revision: Number(run.meta.revision) + 1, gate: command.gate, approval: `Approval: ${command.gate}`,
          material_version: prepared.material.material_version, material_sources: prepared.material.sources,
          artefact_digest: prepared.digest, presentation_digest: prepared.presentation.digest,
          ...(prepared.qaAcceptance ? { qa_acceptance: prepared.qaAcceptance } : {}),
          next_gate_after_approval: prepared.after.current_gate, allowed_after_approval: prepared.after.next_allowed_action },
      });
      checkpoint("before_final_validation");
      const content = appendApprovalOperation(prepared.next, receipt);
      if (candidate) {
        commitRunStepLocked(target.root, { runId: command.run_id, runPath: path, content, revisionId: command.expected_revision_id,
          expectedContent: run.content, nextRevisionId: resultingId, history: prepared.history, outputs: prepared.outputs,
          operationContext, afterWrite: afterWrite ?? checkpoint, writeOptions: { allowApprovalChange: true, appendedRevision: prepared.source, appendedReceipt: receipt,
            appendedBinding: prepared.binding, appendedEvidence: prepared.evidence.length ? prepared.evidence : undefined,
            validateBeforeWrite: prepared.validateBeforeWrite } });
      } else writeRunMutationLocked(target.root, path, content, command.expected_revision_id, {
        allowApprovalChange: true, expectedContent: run.content, appendedReceipt: receipt,
        nextRevisionId: receipt.effect.resulting_revision_id, validateBeforeWrite: prepared.validateBeforeWrite,
        validateDuringTransaction: prepared.validateDuringTransaction, checkpoint, afterWrite,
        operationContext,
      });
      checkpoint("before_response");
      return result("accepted", null, receipt, candidate ? { document_version: candidate.document_version, source_revision_approved: true }
        : documentVersionFields(run.content, command.gate, decidedSourceDigest(prepared.material.sources, command.gate, prepared.digest)));
    }, { checkpoint, operationContext });
  } catch (error) {
    if (error.message === 'AGDF_OPERATION_PAYLOAD_CONFLICT') return result('rejected', 'operation_payload_conflict');
    if (error.message === "AGDF_RUN_WRITE_LOCKED") return result(error.lock_owner_status === "unknown" ? "recovery_required" : "retryable_failure",
      error.lock_owner_status === "unknown" ? "lock_owner_unconfirmed" : "run_write_locked");
    if (error.message === "AGDF_STALE_RUN_REVISION") return result("rejected", "stale_revision", null,
      { recovery: "Prepare the current presentation and obtain a NEW deliberate reply; never rebind an earlier reply." });
    // Rename can succeed before sync or lock release fails. Never infer absence from an exception.
    let current = readRun(target.root, command.run_id);
    // A committed receipt remains observable while its Run-local journal is pending.
    // This acknowledgement is recovery-required, never a readiness/approval claim.
    if (current.rejection?.reason === "run_step_recovery_required") {
      try {
        if (hasSymlinkComponent(target.root, relativePath) || containedRegularFile(target.root, relativePath).status !== "valid") throw Error("run_path_invalid");
        const content = readFileSync(path, "utf8"), parsed = parseRunState(content, command.run_id);
        if (parsed.valid) current = { content, meta: parsed.meta };
      } catch { /* Preserve the unavailable observation. */ }
    }
    if (!current.rejection && sealIsValid(target.root, current.content)) {
      const receipt = readApprovalOperations(current.content).receipts.find((item) => item.operation_id === command.operation_id);
      if (receipt?.request_digest === requestDigest) return result("recovery_required", "commit_acknowledgement_unconfirmed", receipt,
        { recovery: "Retry the identical command to synchronize and acknowledge the canonical receipt." });
      if (current.content === snapshot) return result("retryable_failure", "write_not_committed");
    }
    return result("recovery_required", "canonical_state_unconfirmed",
      null, { recovery: "Inspect the canonical run and pending transaction before retrying; do not infer approval from this response." });
  }
}
