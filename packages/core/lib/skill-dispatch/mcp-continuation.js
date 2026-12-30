import { readRunState } from '../control-evaluation/run-state.js';
import { inspectArtefactRecordingMode } from '../control-state/run-artefact-recording.js';
import { resolveControlCommandTarget } from '../control-state/approval-command-contract.js';
import { continueDeliveryCall, preparedCommandCall } from '../control-state/prepared-control-calls.js';
import { UR_REVIEW_INSTRUCTION } from './service.js';
import { CLOSEOUT_AUTHORING_SCOPE } from '../control-inspect/selection.js';

// Transport guidance over existing routes; code, tests and Git remain external.
export function mcpControlContinuation(input, result, availableGroups = []) {
  if (result.terminal && result.diagnostics?.[0]?.code === 'AGDF_CANONICAL_SCAFFOLD_REQUIRED'
      && result.recovery && availableGroups.includes('agdf_project') && result.target?.governance_target)
    return { ...result, recovery: { ...result.recovery, next_calls: [{ tool: 'agdf_inspect', arguments: { operation: 'operation-contract',
      module: 'agdf_project/project.initialize', presentation_language: input.presentationLanguage,
      working_directory: input.workingDirectory, primary_target: result.target.governance_target, target_source: input.targetSource } }] } };
  // Keep the exact human setup card and terminal stop. This read is guidance
  // for the next authorized turn, never initialization or setup authority.
  if (result.terminal && result.control?.blocking_reason === 'AGDF_CONTROL_FILE_MISSING'
      && availableGroups.includes('agdf_project') && result.target?.governance_target && input.targetSource)
    return { ...result, recovery: { action: 'After the required setup reply, use the supplied read-only creation help. This call neither initializes nor authorizes setup.',
      next_calls: [{ tool: 'agdf_inspect', arguments: { operation: 'operation-contract', module: 'agdf_project/project.initialize',
        presentation_language: input.presentationLanguage, working_directory: input.workingDirectory,
        primary_target: result.target.governance_target, target_source: input.targetSource } }] } };
  // A new Run over MCP is created by agdf_run/run.create; point at its contract instead of a retry.
  if (result.terminal && result.diagnostics?.[0]?.code === 'AGDF_NEW_RUN_OPERATION_REQUIRED' && result.recovery
      && availableGroups.includes('agdf_run') && result.target?.governance_target)
    return { ...result, recovery: { ...result.recovery, next_calls: [{ tool: 'agdf_inspect', arguments: { operation: 'operation-contract',
      module: 'agdf_run/run.create', presentation_language: input.presentationLanguage, working_directory: input.workingDirectory,
      primary_target: result.target.governance_target, target_source: input.targetSource } }] } };
  if (result.terminal || !result.continuation || !result.target?.governance_target) return result;
  const continuation = result.continuation, root = result.target.governance_target;
  const run = continuation.run_id ?? result.control?.run_id, revision = continuation.revision_id ?? result.control?.revision_id;
  const targetId = resolveControlCommandTarget(root).target_id;
  const common = { presentation_language: input.presentationLanguage, working_directory: input.workingDirectory,
    primary_target: root, target_source: input.targetSource };
  const bound = { ...common, run_id: run, expected_revision_id: revision };
  const inspect = (operation, extra = {}, bind = true) => ({ tool: 'agdf_inspect', arguments: { operation, ...(bind ? bound : common), ...extra } });
  const { steps, template_path, artifact_path, ...retained } = continuation;
  const urDecision = continuation.phase === 'presentation_required' && result.control.current_gate === 'UR'
    || continuation.phase === 'source_revision_preparation' && continuation.source_gate === 'UR';
  if (urDecision && run && revision) {
    // Separate optional reads: never auto-execute a search, leak the authoring
    // packet or replace the sole presentation continuation with a review gate.
    retained.review_context = {
      guidance: inspect('contract', { module: 'ur-definition' }, false),
      lookup: inspect('ur-review-context'), required_inputs: ['review'], authorizes: false,
    };
  }
  if (continuation.phase === 'completed_delivery_closeout' && run && revision) {
    return { ...result, continuation: { ...retained, control_transport: 'typed_mcp', external_execution: ['Git operations'],
      instruction: 'Use the current control snapshot and the exact registered OR and QA evidence returned by the supplied read. Follow only its supplied evidence pages. Inspect Git separately for the explicitly requested handoff. This read grants no write or VCS authority.',
      next_calls: [inspect('authoring-inputs', { bundle: true, authoring_scope: CLOSEOUT_AUTHORING_SCOPE })] } };
  }
  if (continuation.phase === 'source_revision_preparation' && run && revision) {
    const missing = ['agdf_record', 'agdf_revise'].filter(group => !availableGroups.includes(group));
    return { ...result, continuation: missing.length
      ? { ...retained, control_transport: 'unavailable', missing_mcp_groups: missing }
      : { ...retained, control_transport: 'typed_mcp',
        next_calls: [inspect('operation-contract', { module: 'agdf_revise/source_revision.preview', gate: continuation.source_gate })] } };
  }
  let recording;
  if (['prd_definition', 'sd_definition', 'tp_definition'].includes(continuation.phase))
    recording = inspectArtefactRecordingMode(readRunState(root, { runId: run, ignoreRunIdEnv: true }), result.control.current_gate);
  let nextCalls, requiredGroups = [], instruction = continuation.instruction ?? '';
  if (continuation.phase === 'planned_ur_definition') {
    requiredGroups = ['agdf_record'];
    nextCalls = continuation.next_calls;
    instruction += ' Use planned_material.stage and the planning scope; do not substitute Run material or a shell writer.';
  } else if (continuation.phase === 'run_missing' || continuation.phase === 'resolve_delivery_run') {
    requiredGroups = ['agdf_run'];
    nextCalls = [inspect('operation-contract', { module: 'agdf_run/run.create' }, false)];
    instruction = continuation.phase === 'resolve_delivery_run'
      ? instruction.replace('choose an unused run_id and redispatch with intake: true and intake_mode: new', 'call agdf_run/run.create with a new original operation UUID and semantic title; resume its returned Run/revision')
      : 'Create independent work via agdf_run/run.create with the requested semantic title and one original UUID. Resume returned Run/revision. No validator or user ID question.';
  } else if (run && revision) {
    const phase = continuation.phase;
    const kind = phase === 'presentation_required' ? 'presentation.prepare'
      : phase === 'compact_closeout' || phase === 'closeout' ? 'closeout.record'
      : phase === 'ur_definition' && continuation.draft_registered ? 'ur_draft.replace'
      : ['prd_definition', 'sd_definition', 'tp_definition', 'required_gate_artifact'].includes(phase) ? 'artefact.record'
      : phase === 'verified_change_record' || phase === 'compact_implementation' && continuation.mode === 'verified_change' ? 'verified_change.record' : 'step.record';
    const group = kind === 'presentation.prepare' ? 'agdf_prepare' : kind === 'closeout.record' ? 'agdf_closeout'
      : kind === 'ur_draft.replace' ? 'agdf_revise' : 'agdf_record';
    requiredGroups = kind === 'presentation.prepare' ? [group] : [group, 'agdf_record'];
    nextCalls = [inspect('authoring-inputs', { bundle: true })];
    if (phase === 'presentation_required') nextCalls = [preparedCommandCall(group, kind, { ...bound, target_id: targetId },
      { gate: result.control.current_gate }).call];
    instruction = phase === 'presentation_required'
      ? (urDecision ? UR_REVIEW_INSTRUCTION : '') + 'Prepare this gate via agdf_prepare/presentation.prepare, then presentation.deliver: default markdown, optional non-primary decision-view. Forward selected text once. Wait for a NEW deliberate response; earlier replies cannot approve it.'
      : `${instruction} Typed MCP: honor any question/stop instruction above first. An already bound authoring assignment needs no repeated author dispatch or intake for the same snapshot. Use next_action.call and fill only its declared input fields; the adapter retains immutable target/Run/revision/UUID. Ready calls are forwarded unchanged. After a canonical save, follow its returned next action once. Read complete documents[].content and join any fragments across all bundled authoring-inputs pages; document_manifest contains metadata only. Never coerce absent content into a replacement string. The included formats and bound forms replace a second operation-contract read. The material call takes plain UTF-8 <=48 KiB per file within the 64 KiB JSON request bound: put seals the private transfer in one call. The returned recording form requires actual author/review inputs, never an automatic review attestation. For larger files use multipart through its inspected contract, retaining each supplied action UUID. Recovery-only original calls are not an alternative normal path. continue_delivery dispatches deliberately have no expected_revision_id or intake fields. Attest mappings only after source review. All four modes: control uses MCP; editing/tests/Git stay external.`;
    if (continuation.mode === 'verified_change') instruction = instruction.replace(/through the existing record\/run-update owner/gu, 'through verified_change.record phase execution')
      .replace(/Complete the linked Verified Change Mini-Closeout.*?Git-aware CLI evaluation\./u, 'Stage the linked Verified Change Mini-Closeout and use closeout.record with its exact confirmation; the Core checks actual Git observations.');
  }
  const missing = [...new Set(requiredGroups)].filter(group => !availableGroups.includes(group));
  if (missing.length && continuation.phase === 'planned_ur_definition') return { ...result,
    continuation: { ...continuation, control_transport: 'unavailable', missing_mcp_groups: missing,
      instruction: 'Planning Core capability is unavailable in this host. Enable the compatible AGDF Core record group before any mutation. No shell-writing or Run-intake fallback.' } };
  if (missing.length) return { ...result, presentation: continuation.phase === 'presentation_required' ? null : result.presentation,
    continuation: { ...continuation, control_transport: 'cli_fallback', missing_mcp_groups: missing,
      transport_reason: 'required_mcp_group_unavailable' } };
  return { ...result, presentation: continuation.phase === 'presentation_required' ? null : result.presentation,
    continuation: { ...retained, instruction, control_transport: 'typed_mcp', external_execution: ['source edits', 'actual tests', 'Git operations'],
      ...(run && revision ? { resume_call: continueDeliveryCall({ ...common, run_id: run }) } : {}),
      ...(recording ? { recording, instruction: instruction + ' ' + recording.instruction } : {}),
      ...(nextCalls ? { next_calls: nextCalls } : {}) } };
}
