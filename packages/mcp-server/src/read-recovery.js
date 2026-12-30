import { isDeepStrictEqual } from 'node:util';
import { channel } from 'node:diagnostics_channel';
import { DispatchExecutionError, confirmedReadTimeout } from './worker.js';

const attempts = channel('agdf.inspect.attempt');
const allowedCauses = new Set(['dispatch_timeout', 'dispatch_cancelled', 'dispatch_busy', 'resource_limit',
  'dispatch_worker_termination_unconfirmed', 'generation_response_unknown', 'generation_connection_lost',
  'generation_unavailable', 'session_expired', 'prepared_call_unknown']);
const duration = n => Number.isFinite(n) && n >= 0 && n <= 60000 ? Math.round(n) : null;

export function phases(read) {
  return { queue_ms: duration(read.queue_ms), execution_ms: duration(read.execution_ms),
    closure_ms: duration(read.closure_ms) };
}

function observe(read, elapsed, code, outcome) {
  if (attempts.hasSubscribers) attempts.publish({ tool: 'agdf_inspect', operation: read.operation,
    attempt: read.attempt, elapsed_ms: duration(elapsed), ...phases(read),
    cause: code ? allowedCauses.has(code) ? code : 'other' : null, outcome });
}

// One invocation of a validated read only. The caller retains publication,
// journaling, continuation selection and the original command's receipt.
export async function executeRead({ input, signal, resolve, owner, invoke, now = () => performance.now() }) {
  const snapshot = structuredClone(input);
  const started = now(), limit = started + 60_000;
  const originalOwner = owner();
  let binding;
  for (let attempt = 1; attempt <= 2; attempt++) {
    if (signal?.aborted) throw new DispatchExecutionError('dispatch_cancelled', 'not_dispatched');
    if (attempt === 2) {
      // Re-resolve the original reference. Never acquire a new page or lease.
      if (!isDeepStrictEqual(snapshot, resolve()) || !isDeepStrictEqual(snapshot, input))
        throw new DispatchExecutionError('session_expired', 'not_dispatched');
      if (originalOwner == null || owner() !== originalOwner) throw new DispatchExecutionError('generation_unavailable', 'not_dispatched');
    }
    const admitted = now();
    if (signal?.aborted) throw new DispatchExecutionError('dispatch_cancelled', 'not_dispatched');
    if (limit - admitted <= 1) throw new DispatchExecutionError('dispatch_timeout', 'not_dispatched');
    const read = { operation: snapshot.operation, attempt, started, binding, deadline: Math.min(admitted + 30_000, limit) };
    let result, failure;
    try { result = await invoke(read); }
    catch (error) { failure = error || new DispatchExecutionError('dispatch_worker_failed'); }
    const end = now();
    const timedOut = confirmedReadTimeout(failure) || (!failure && read.confirmedTimeout === true);
    const cancelled = signal?.aborted && (failure?.code ?? read.failureCode) !== 'dispatch_worker_termination_unconfirmed';
    const retry = timedOut && attempt === 1 && !cancelled && end + 1 < limit;
    const code = cancelled ? 'dispatch_cancelled' : timedOut ? 'dispatch_timeout'
      : failure?.code ?? read.failureCode ?? (failure ? 'other' : null);
    observe(read, end - admitted, code, retry ? 'retry_eligible' : code ? 'failed' : 'completed');
    if (cancelled) throw new DispatchExecutionError('dispatch_cancelled', 'not_dispatched');
    if (retry) { binding = read.binding; continue; }
    if (failure) {
      if (failure instanceof DispatchExecutionError) failure.readAttempt = attempt;
      throw failure;
    }
    return result;
  }
}
