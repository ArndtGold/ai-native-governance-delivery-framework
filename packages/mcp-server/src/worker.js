import { Worker } from "node:worker_threads";

const WORKER_URL = new URL("./worker-entry.js", import.meta.url);
const PHASES = new Set(['runtime_provenance', 'operation', 'result']);

export class DispatchExecutionError extends Error {
  constructor(code, dispatch = 'unknown', field, { cause_code, worker_phase } = {}) {
    super(code);
    this.name = "DispatchExecutionError";
    this.code = code;
    this.dispatch = dispatch;
    this.facts = { code, dispatch, ...(field ? { field } : {}),
      ...(cause_code ? { cause_code } : {}), ...(worker_phase ? { worker_phase } : {}) };
  }
}

// Only our timer can attest a timeout. A failure posted by a worker, a
// supervisor error or a nested cause is not termination evidence.
const timers = new WeakSet();
function timeout(dispatch) {
  const error = new DispatchExecutionError('dispatch_timeout', dispatch);
  timers.add(error);
  return error;
}
export const confirmedReadTimeout = error => timers.has(error);

export function workerBudget(timeoutMs, read, now) {
  const limit = timeoutMs ?? (read ? 30_000 : 10_000);
  return read ? Math.min(limit, read.deadline - now) : limit;
}

// Forwards Core lock ownership announcements from a dispatch thread to its executor.
// Used by worker-entry.js; posting is synchronous, and Node drains posted messages
// before it emits the worker's exit event.
export function ownedLockForwarder(send) {
  return ({ phase, lock_path: lockPath, token, guard }) =>
    send({ type: 'lock', phase, lock_path: lockPath, token, ...(guard && { guard }) });
}

export function createWorkerDispatchExecutor({
  surface, expectedVersion, commandGroups, timeoutMs, WorkerClass = Worker,
  onEvent = () => {}, releaseOwnedLock = null, releaseGuard = null,
} = {}) {
  if (timeoutMs !== undefined && (!Number.isSafeInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 10_000)) throw Error('dispatch_deadline_invalid');
  // The request budget includes both execution and confirmed worker shutdown.
  // Reserve up to one second instead of beginning shutdown at the deadline.
  let active = null;
  let closed = false;
  const waiting = [];
  const rejectWaiting = error => { for (const job of waiting.splice(0)) { job.cleanup(); job.reject(error); } };
  const drain = () => {
    if (active || closed || !waiting.length) return;
    const job = waiting.shift(); job.cleanup();
    execute(job.argumentsValue, { ...job.options, deadline: job.deadline, queued: true }).then(job.resolve, job.reject).finally(drain);
  };
  const event = (phase, started) => {
    try { onEvent({ phase, elapsed_ms: performance.now() - started }); } catch {}
  };
  const execute = async (argumentsValue, { signal, toolName, trusted, deadline, read, beforeStart, queued = false } = {}) => {
      if (active) throw new DispatchExecutionError("dispatch_busy", 'not_dispatched');
      if (signal?.aborted) throw new DispatchExecutionError("dispatch_cancelled", 'not_dispatched');
      beforeStart?.(queued);
      return new Promise((resolve, reject) => {
        let settled = false, exited = false, completion, workerPhase = 'worker_start';
        let confirmExit;
        const actualExit = new Promise(resolve => { confirmExit = resolve; });
        const started = performance.now();
        if (read) read.queue_ms = started - read.admitted;
        const budget = deadline - started;
        if (budget <= (read ? 1 : 0)) { reject(timeout('not_dispatched')); return; }
        let worker;
        try { worker = new WorkerClass(WORKER_URL, {
          workerData: { surface, expectedVersion, commandGroups, argumentsValue, toolName: toolName ?? null, materialGrants: trusted?.materialGrants, inputContext: trusted?.inputContext },
        }); } catch { reject(new DispatchExecutionError('dispatch_worker_failed', 'not_dispatched')); return; }
        event('worker_start', started);
        const current = { worker, timer: null, cleanupSignal: null, cancel: () => finish(reject, new DispatchExecutionError("dispatch_cancelled")) };
        active = current;
        // Locks this worker announced and has not reported released. Its thread shares the
        // server PID, so stale-lock recovery would treat them as live forever.
        const held = new Map(), guards = new Map();
        let cleanupConfirmed = true;
        const releaseHeldLocks = () => {
          if (!held.size && !guards.size) return;
          let released = 0;
          // Inner claims were announced last. Keep the exact exit evidence
          // while reconciling transient contention, never grant it to a successor.
          for (let pass = 0; guards.size && pass < 3; pass++) {
            for (const [token, message] of [...guards].reverse()) {
              try {
                const state = releaseGuard?.(message.lock_path, token, message.guard);
                if (state === 'released' || state === 'absent' || state === 'foreign') guards.delete(token);
              } catch { /* No transfer of authority on an inconclusive release. */ }
            }
          }
          const unresolved = new Set([...guards.values()].map(item => item.lock_path));
          for (const [token, lockPath] of held) {
            if (unresolved.has(lockPath)) continue;
            try {
              const state = releaseOwnedLock?.(lockPath, token);
              if (state === 'released') released++;
              if (!['released', 'absent', 'foreign'].includes(state)) unresolved.add(lockPath);
            } catch { unresolved.add(lockPath); }
          }
          if (unresolved.size) {
            cleanupConfirmed = false;
            try { onEvent({ phase: 'lock_recovery_required', count: unresolved.size, elapsed_ms: performance.now() - started }); } catch {}
          }
          guards.clear();
          held.clear();
          try { onEvent({ phase: 'locks_released', elapsed_ms: performance.now() - started, count: released }); } catch {}
        };
        // Called only after actual exit or confirmed termination: the thread no longer runs.
        const release = () => { releaseHeldLocks(); if (active === current) { active = null; queueMicrotask(drain); } };
        const finish = (callback, value) => {
          if (settled) return completion;
          settled = true;
          clearTimeout(current.timer);
          current.cleanupSignal?.();
          const endingAt = performance.now();
          if (read) read.execution_ms = endingAt - started;
          event('termination', started);
          completion = (async () => {
            let confirmationTimer;
            // Confirmation consumes the remaining request budget; it cannot add another full deadline.
            const bounded = new Promise(done => {
              confirmationTimer = setTimeout(() => done(false), Math.max(0, deadline - performance.now()));
            });
            let ending;
            try { ending = exited ? actualExit : Promise.resolve(worker.terminate()).then(() => {
              exited = true; release(); return true;
            }, () => actualExit); }
            catch { ending = actualExit; }
            const confirmed = exited || await Promise.race([ending, actualExit, bounded]);
            clearTimeout(confirmationTimer);
            if (read) read.closure_ms = performance.now() - endingAt;
            if (confirmed) {
              release();
              if (!cleanupConfirmed) timers.delete(value);
              event('terminated', started); callback(value);
            } else {
              // A late actual exit may release capacity; rejection alone never proves termination.
              event('termination_unconfirmed', started);
              current.unconfirmed = true;
              rejectWaiting(new DispatchExecutionError('dispatch_busy', 'not_dispatched'));
              reject(new DispatchExecutionError('dispatch_worker_termination_unconfirmed', 'unknown', undefined, {
                ...(callback === reject && value instanceof DispatchExecutionError ? { cause_code: value.code } : {}),
                worker_phase: workerPhase,
              }));
            }
          })();
          return completion;
        };
        const cancel = () => finish(reject, new DispatchExecutionError("dispatch_cancelled"));
        if (signal) {
          current.cleanupSignal = () => signal.removeEventListener("abort", cancel);
          signal.addEventListener("abort", cancel, { once: true });
        }
        const reserve = Math.min(1_000, Math.max(1, Math.floor(budget / 4)));
        current.timer = setTimeout(() => finish(reject, timeout()), Math.max(0, deadline - performance.now() - reserve));
        worker.on("message", message => {
          // Lock messages also arrive after settlement while the worker drains.
          if (message?.type === 'lock') {
            if (typeof message.token === 'string' && typeof message.lock_path === 'string') {
              if (Object.hasOwn(message, 'guard')) {
                if (message.phase === 'intent') guards.set(message.token, message);
                else if (message.phase === 'released') guards.delete(message.token);
              } else if (message.phase === 'intent') held.set(message.token, message.lock_path);
              else if (message.phase === 'released') held.delete(message.token);
            }
            return;
          }
          if (settled) return;
          if (message?.type === 'phase') {
            if (PHASES.has(message.phase)) { workerPhase = message.phase; event(message.phase, started); }
          } else if (message?.type === "result") { workerPhase = 'result'; finish(resolve, message.result); }
          else if (message?.type === 'failure') finish(reject, new DispatchExecutionError(message.code, message.dispatch, message.field));
          else finish(reject, new DispatchExecutionError('dispatch_worker_failed'));
        });
        worker.once("error", () => finish(reject, new DispatchExecutionError("dispatch_worker_failed")));
        worker.once("exit", () => {
          exited = true;
          confirmExit(true);
          if (settled) release();
          else finish(reject, new DispatchExecutionError("dispatch_worker_failed"));
        });
        // Cover an abort racing listener installation.
        if (signal?.aborted) cancel();
      });
    };
  return Object.freeze({
    execute(argumentsValue, options = {}) {
      if (closed) return Promise.reject(new DispatchExecutionError(active ? 'dispatch_busy' : 'dispatch_cancelled', 'not_dispatched'));
      if (options.signal?.aborted) return Promise.reject(new DispatchExecutionError('dispatch_cancelled', 'not_dispatched'));
      const now = performance.now();
      const read = options.toolName === 'agdf_inspect' && options.read?.operation === argumentsValue?.operation
        ? options.read : undefined;
      if (options.read && !read) return Promise.reject(new DispatchExecutionError('dispatch_input_invalid', 'not_dispatched'));
      if (read) read.admitted = now;
      const budget = workerBudget(timeoutMs, read, now);
      if (!(budget > 0)) return Promise.reject(timeout('not_dispatched'));
      const deadline = now + budget;
      if (!active && !waiting.length) return execute(argumentsValue, { ...options, deadline });
      // Only immutable Inspect requests wait. Commands still report contention;
      // no write is replayed, parallelized or admitted after unknown termination.
      if (options.toolName !== 'agdf_inspect' || active?.unconfirmed)
        return Promise.reject(new DispatchExecutionError('dispatch_busy', 'not_dispatched'));
      if (waiting.length >= 8) return Promise.reject(new DispatchExecutionError('resource_limit', 'not_dispatched'));
      return new Promise((resolve, reject) => {
        const job = { argumentsValue, options, deadline, resolve, reject };
        const remove = error => {
          const index = waiting.indexOf(job);
          if (index < 0) return;
          waiting.splice(index, 1); job.cleanup();
          if (read) read.queue_ms = performance.now() - now;
          reject(error);
        };
        const abort = () => remove(new DispatchExecutionError('dispatch_cancelled', 'not_dispatched'));
        const timer = setTimeout(() => remove(timeout('not_dispatched')), budget);
        job.cleanup = () => { clearTimeout(timer); options.signal?.removeEventListener('abort', abort); };
        waiting.push(job); options.signal?.addEventListener('abort', abort, { once: true });
        if (options.signal?.aborted) abort();
      });
    },
    async close() { closed = true; rejectWaiting(new DispatchExecutionError('dispatch_cancelled', 'not_dispatched')); await active?.cancel(); },
    get active() { return Boolean(active); },
  });
}

export function createAgdfWorkerExecutor(runtime, options = {}) {
  return createWorkerDispatchExecutor({
    surface: runtime.trustedContext.surface,
    expectedVersion: runtime.trustedContext.expectedVersion,
    commandGroups: runtime.trustedContext.commandGroups,
    ...options,
  });
}
