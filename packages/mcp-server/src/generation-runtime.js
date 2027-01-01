// A directly owned private child. It never reads or writes public MCP STDIO.
import { createHash } from 'node:crypto';
import { phases, resolvedReadTarget, retryStartCheck } from './read-recovery.js';
import { createAgdfWorkerExecutor, confirmedReadTimeout, DispatchExecutionError } from './worker.js';
import { loadCockpitResource } from './cockpit-resource.js';
import { generationMessage, validGenerationMessage, generationManifest, generationFailureReason } from './generation-protocol.js';
import { createMcpDispatchRuntime, createMcpDecisionRuntime, createMcpCockpitRuntime, DECISION_UI_URI,
  inspectMcpDispatcherRuntime, releaseAbandonedGuard, releaseAbandonedOwnedLock } from 'create-agdf/mcp-worker-runtime';
export function startGenerationRuntime({ epoch, generation, channel }) {
  let runtime, executor, starting = false, closing = false, inflight = 0, serverDigest, sdkDigest, uiDigest;
  const observed = new Set(), unknown = new Set(), reads = new Map();
  function status() {
    const owned = runtime?.inspectOwnership?.() ?? { views: 0 };
    return { ...owned, inflight: inflight + (starting ? 1 : 0) + (owned.inflight ?? 0),
      executor: executor?.active ? 1 : 0, uncertain: unknown.size + (owned.uncertain ?? 0), closing };
  }
  // Companion events (SD SDD-006): this generation executed the call, so it journals the final result
  // once, before the result leaves; a failing journal never changes or delays the result.
  function journal(name, args, projected) {
    try { return runtime.observeOutcome?.(name, args, projected) === true; } catch { return false; /* notification only */ }
  }
  function send(input, kind, payload, context = {}) {
    const reply = generationMessage(epoch, generation, kind, payload, context, input.original_operation_id, input.request_id);
    if (validGenerationMessage(reply, { epoch, generation, reply: true })) channel.send(reply);
    else channel.send(generationMessage(epoch, generation, 'failure', { reason: 'generation_result_limit' }, {}, input.original_operation_id, input.request_id));
  }
  channel.on('message', async input => {
    if (!validGenerationMessage(input, { epoch, generation }) || observed.has(input.request_id)) return;
    if (input.kind === 'cancel_read') { reads.get(input.payload.request_id)?.abort(); return; }
    if (observed.size >= 8192) { send(input, 'failure', { reason: 'generation_request_capacity' }); return; }
    observed.add(input.request_id);
    try {
      if (input.kind === 'qualify') {
        if (runtime || starting || closing) throw Error('generation_already_initialized');
        starting = true;
        const { surface, commandGroups, cockpitDir, cockpitMode } = input.payload;
        const inspected = inspectMcpDispatcherRuntime();
        if (inspected.provenanceStatus !== 'matched') throw Error('runtime_provenance_invalid');
        runtime = cockpitDir || cockpitMode ? await createMcpCockpitRuntime({ surface, cockpitDir, cockpitMode, inspected })
          : createMcpDispatchRuntime({ surface, commandGroups, inspected });
        if (!cockpitDir && !cockpitMode && surface === 'codex') {
          const ui = { uri: DECISION_UI_URI, mimeType: 'text/html;profile=mcp-app', limit: 4 * 1024 ** 2, kind: 'decision' };
          ui.digest = loadCockpitResource(ui).digest;
          runtime = await createMcpDecisionRuntime({ runtime, ui });
        }
        if (runtime.ui) uiDigest = loadCockpitResource(runtime.ui).digest;
        if (runtime.mode === 'cockpit' && uiDigest) runtime.bindResourceIdentity({ digest: uiDigest, version: inspected.expectedVersion });
        // Inspect reports package-owned immutable identities, not caller evidence.
        sdkDigest = inspected.generationIdentity.sdk_digest; serverDigest = inspected.generationIdentity.server_digest;
        executor = runtime.mode === 'cockpit' ? null : createAgdfWorkerExecutor(runtime, { releaseOwnedLock: releaseAbandonedOwnedLock, releaseGuard: releaseAbandonedGuard });
        const support = { ui: Boolean(runtime.ui), app_mediation: runtime.mode === 'decision'
          && runtime.trustedContext.decisionQualification(input.context.client, uiDigest) === true };
        starting = false;
        send(input, 'qualified', { manifest: generationManifest(runtime, uiDigest, sdkDigest),
          producer: { server_digest: serverDigest, dispatcher_digest: inspected.generationIdentity.dispatcher_digest, sdk_digest: sdkDigest }, support });
      } else if (input.kind === 'session_inspect') {
        send(input, 'status', status());
      } else if (input.kind === 'shutdown') {
        if (closing || starting || inflight || unknown.size) throw Error('generation_work_protected');
        closing = true;
        await executor?.close(); await runtime?.close?.();
        const remaining = status();
        if (remaining.views || remaining.inflight || remaining.executor || remaining.uncertain) throw Error('generation_cleanup_unconfirmed');
        send(input, 'closed', remaining);
        channel.close(); // Natural exit, no kill, after all owned work is closed.
      } else {
        if (!runtime || closing) throw Error('generation_unavailable');
        const { name } = input.payload;
        let args = input.payload.arguments;
        const tool = runtime.tool?.(name) ?? runtime.tools.find(t => t.name === name);
        if (!tool || tool.requiresUi && input.context.uiSupported !== true) throw Error('resource_denied');
        ++inflight;
        const parentOwned = typeof tool.parentOwned === 'function' ? tool.parentOwned(args) : tool.parentOwned;
        const started = performance.now();
        let result, read, binding, journaled = false, phase = parentOwned || !executor ? 'parse' : 'execute';
        try {
          phase = 'parse';
          args = runtime.prepareInput?.(name, args) ?? args;
          phase = parentOwned || !executor ? 'parse' : 'execute';
          if (parentOwned || !executor) {
            const parsed = tool.parse(args); phase = 'execute';
            result = await tool.execute(parsed, undefined, input.context);
          } else {
            const request = input.context.read;
            if (request && runtime.recoverableInspect?.(name, args) && tool.definition.annotations?.readOnlyHint === true
              && tool.definition.annotations.idempotentHint === true && runtime.validatePublicInput(name, args)
              && [1, 2].includes(request.attempt) && Number.isFinite(request.deadline) && Number.isFinite(request.started)) {
              if (resolvedReadTarget(runtime, args)) binding = createHash('sha256').update(JSON.stringify(args)).digest('hex');
              else if (request.attempt === 2) throw new DispatchExecutionError('target_unresolved', 'not_dispatched');
              if (request.attempt === 2 && binding !== request.binding)
                throw new DispatchExecutionError('session_expired', 'not_dispatched');
              reads.set(input.request_id, new AbortController());
              read = { operation: args.operation, attempt: request.attempt, expiresAt: request.expiresAt,
                deadline: request.deadline - performance.timeOrigin };
            }
            result = await executor.execute(args, { toolName: name, trusted: runtime.prepareDispatch?.(name, args),
              read, beforeStart: retryStartCheck(runtime, args, read), signal: reads.get(input.request_id)?.signal });
          }
          if (runtime.postprocessToolResult) result = await runtime.postprocessToolResult(name, args, result, input.context);
          if (input.original_operation_id && result.outcome === 'effect_unknown') unknown.add(input.original_operation_id);
          if (name === 'agdf_inspect' && args.operation === 'operation-status' && result.report?.status === 'recorded'
            && (result.report.receipt?.operation_id ?? result.report.receipt?.operation?.operation_id) === args.module.split('/').at(-1)) unknown.delete(args.module.split('/').at(-1));
          const projected = runtime.projectToolResult(name, args, result);
          journaled = journal(name, args, projected);
          send(input, 'result', projected, read ? phases(read) : {});
        } catch (error) {
          const facts = runtime.normalizeFailure(error, { phase });
          if (input.original_operation_id && facts.dispatch !== 'not_dispatched') unknown.add(input.original_operation_id);
          const projected = runtime.projectToolResult(name, args, runtime.failure(facts.code, name, args, { ...facts, readAttempt: read?.attempt,
            elapsed_ms: read ? performance.timeOrigin + performance.now() - input.context.read.started : performance.now() - started }), facts);
          // One call leaves at most one event: a failure after its result left an event adds none.
          if (!journaled) journal(name, args, projected);
          send(input, 'result', projected, read ? { ...phases(read),
            ...(binding && confirmedReadTimeout(error) && { confirmedTimeout: true, binding }) } : {});
        } finally { reads.delete(input.request_id); --inflight; }
      }
    } catch (error) { if (input.kind === 'qualify') starting = false; send(input, 'failure', { reason: generationFailureReason(error) }); }
  });
  channel.on('disconnect', () => {
    // Loss of the facade does not cancel or replay business effects. Timers and
    // existing worker/view owners retain their bounds; no process-wide force kill.
    if (!closing) { void executor?.close().catch(() => {}); void runtime?.close?.().catch(() => {}); }
  });

}
