import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Worker } from 'node:worker_threads';
import { EventEmitter } from 'node:events';
import { channel } from 'node:diagnostics_channel';
import { Client } from '@modelcontextprotocol/client';
import { InMemoryTransport } from '@modelcontextprotocol/server';
import { executeRead } from '../src/read-recovery.js';
import { buildAgdfServer } from '../src/server.js';
import { createPreparedCallTransport } from '../src/prepared-call-transport.js';
import { buildFixture } from '../../../evals/mcp-ergonomics/lib/fixtures.js';
import { createTestRuntime } from './runtime-fixture.js';
import { createWorkerDispatchExecutor, workerBudget, DispatchExecutionError } from '../src/worker.js';

const input = { operation: 'operation-contract', module: 'agdf_record/material.stage' };
const options = { toolName: 'agdf_inspect', read: { operation: input.operation, deadline: performance.now() + 30000 } };

test('a real twelve-second read completes once before shutdown', async () => {
  let starts = 0;
  class SlowRead extends Worker {
    constructor() {
      super("setTimeout(() => require('node:worker_threads').parentPort.postMessage({type:'result',result:42}), 12000)", { eval: true });
      starts++;
    }
  }
  const executor = createWorkerDispatchExecutor({ WorkerClass: SlowRead });
  const start = performance.now();
  try {
    assert.equal(await executor.execute(input, options), 42);
    assert.ok(performance.now() - start >= 12000);
    assert.equal(starts, 1);
    assert.equal(executor.active, false);
  } finally { await executor.close(); }
});

const runtime = createTestRuntime();
const name = 'agdf_inspect';
const base = { working_directory: '/tmp/PRIVATE', primary_target: '/tmp/PRIVATE',
  presentation_language: 'de', target_source: 'explicit_target', run_id: 'fixture' };
const request = { ...base, ...input, expected_revision_id: '00000000-0000-4000-8000-000000000003' };
function envelope(args, report) {
  return { ...runtime.failure('dispatch_busy', name, args), outcome: 'inspect_result',
    operation: args.operation, terminal: false, recovery: null, presentation: null, target: { resolution_state: 'resolved' },
    report: { available: true, ...report }, diagnostics: [],
    timing: { wrapper_ms: 0, input_ms: 0, target_ms: 0, control_ms: 0, render_ms: 0, total_ms: 0 },
    host_action: { mode: 'consume_report_and_continue', source: 'report', allow_surrounding_text: true,
      may_request_run_or_evidence: false } };
}
function fixture(start, terminate = async () => {}) {
  const calls = [];
  class Probe extends EventEmitter {
    constructor(_, { workerData: { argumentsValue: args } }) {
      super();
      const seq = calls.push(structuredClone(args));
      queueMicrotask(() => start(this, seq, args));
    }
    terminate() { return terminate(this); }
  }
  return { calls, executor: createWorkerDispatchExecutor({ WorkerClass: Probe, timeoutMs: 120 }) };
}
async function clientRun(executor, fn) {
  const server = buildAgdfServer({ runtime, executor });
  const client = new Client({ name: 'read-recovery', version: '1' });
  const [a, b] = InMemoryTransport.createLinkedPair();
  try { await server.connect(b); await client.connect(a); await fn(client); }
  finally { await client.close(); await server.closeAgdfRuntime(); await server.close(); }
}

test('direct, folded and prepared SDK reads preserve the page and never replay the outer result', async () => {
  const { calls, executor } = fixture((worker, seq, args) => {
    if (args.operation === 'gate-check') worker.emit('message', { type: 'result',
      result: envelope(args, { marker: 'retained', next_calls: [{ tool: name, arguments: request }] }) });
    else if ([2, 5, 7].includes(seq)) worker.emit('message', { type: 'result', result: envelope(args, { seq }) });
  });
  const trace = [], record = value => trace.push(value), events = channel('agdf.inspect.attempt');
  events.subscribe(record);
  try {
    await clientRun(executor, async client => {
      const first = await client.callTool({ name, arguments: request });
      assert.equal(first.structuredContent.report?.seq, 2, JSON.stringify(first).slice(0, 900));
      const outer = await client.callTool({ name, arguments: { ...base, operation: 'gate-check' } });
      assert.equal(outer.structuredContent.report.marker, 'retained');
      assert.equal(outer.structuredContent.next_read.result.report.seq, 5);
      const ref = outer.structuredContent.report.next_calls[0].arguments;
      assert.ok(ref.prepared_call_id);
      const last = await client.callTool({ name, arguments: ref });
      assert.equal(last.structuredContent.report.seq, 7);
    });
  } finally { events.unsubscribe(record); }
  assert.equal(calls.length, 7);
  for (const index of [0, 3, 5]) assert.deepEqual(calls[index], calls[index + 1]);
  assert.deepEqual(trace.map(t => t.attempt), [1, 2, 1, 1, 2, 1, 2]);
  assert.ok(trace.every(t => JSON.stringify(t).length < 300 && !JSON.stringify(t).includes('PRIVATE')
    && [t.queue_ms, t.execution_ms, t.closure_ms].every(Number.isFinite)));
});

test('one localized final timeout, identical host and SDK guidance, no raw input', async () => {
  for (const presentation_language of ['de', 'en']) {
    const { calls, executor } = fixture(() => {});
    await clientRun(executor, async client => {
      const result = await client.callTool({ name, arguments: { ...request, presentation_language } });
      const { host_action, diagnostics } = result.structuredContent;
      assert.equal(result.isError, true);
      assert.equal(host_action.text, result.content[1].text);
      assert.match(host_action.text, /dispatch_timeout, agdf_inspect\/operation-contract, \d+ ms/);
      assert.match(host_action.text, presentation_language === 'de' ? /einmalige Wiederholung/ : /single retry/);
      assert.ok(!host_action.text.includes('PRIVATE'));
      assert.deepEqual(diagnostics[0], { code: 'dispatch_timeout', read_attempt: 2 });
    });
    assert.equal(calls.length, 2);
  }
});

test('positive admission excludes commands, false hints, sessions, status and dispatch', () => {
  for (const tool of ['agdf_approve', 'agdf_prepare', 'agdf_record', 'agdf_dispatch', 'agdf_revise'])
    assert.equal(runtime.recoverableInspect(tool, { ...request, readOnlyHint: true }), false);
  for (const extra of [{ command: {} }, { session_id: 's' }, { operation: 'operation-status' }, { operation: 'doctor' }])
    assert.equal(runtime.recoverableInspect(name, { ...request, ...extra }), false);
});

const execute = (executor, overrides = {}) => executeRead({ input: request, resolve: () => request,
  owner: () => 1, invoke: read => executor.execute(request, { toolName: name, read }), ...overrides });

test('timer proof cannot be forged, lost or borrowed from an unconfirmed exit', async () => {
  for (const kind of ['message', 'failure', 'unconfirmed', 'supervisor']) {
    let count = 0, worker;
    const { executor, calls } = fixture(w => {
      worker = w;
      if (kind === 'message') w.emit('message', { type: 'result', result: { diagnostics: [{ code: 'dispatch_timeout' }] } });
      if (kind === 'failure') w.emit('message', { type: 'failure', code: 'dispatch_timeout' });
    }, kind === 'unconfirmed' ? () => new Promise(() => {}) : undefined);
    const run = execute(executor, kind === 'supervisor' ? { invoke() { count++; throw new DispatchExecutionError('dispatch_timeout'); } } : {});
    if (kind === 'message') assert.equal((await run).diagnostics.length, 1);
    else await assert.rejects(run, { code: kind === 'unconfirmed' ? 'dispatch_worker_termination_unconfirmed' : 'dispatch_timeout' });
    assert.equal(count + calls.length, 1);
    assert.equal(executor.active, kind === 'unconfirmed');
    worker?.emit('exit', 1);
    await executor.close();
  }
});

test('expired reference, changed cursor, switched generation and abort stop before retry', async () => {
  for (const kind of ['expired', 'changed', 'generation', 'abort', 'abort-retry', 'failed-retry']) {
    const controller = new AbortController();
    let time = 0;
    const registry = createPreparedCallTransport({ now: () => time, lifetimeMs: 10, validateRead: () => true });
    const page = { ...request, operation: 'authoring-inputs', cursor: 'PRIVATE' };
    const ref = registry.decorate({ next_calls: [{ tool: name, arguments: page }] }).next_calls[0].arguments;
    const { calls, executor } = fixture((w, seq) => {
      if (seq === 2 && kind === 'abort-retry') controller.abort();
      if (seq === 2 && kind === 'failed-retry') w.emit('message', { type: 'failure', code: 'dispatch_busy' });
    }, async worker => {
      time = 11;
      if (kind === 'abort') controller.abort();
      worker.emit('message', { type: 'result', result: 'late' });
    });
    const run = execute(executor, { input: page, signal: controller.signal,
      owner: () => kind === 'generation' ? time : 0,
      resolve: () => kind === 'expired' ? registry.resolve(name, ref) : kind === 'changed' ? { ...page, cursor: 'other' } : page,
      invoke: read => executor.execute(page, { toolName: name, read, signal: controller.signal }) });
    const code = kind === 'generation' ? 'generation_unavailable' : kind.startsWith('abort') ? 'dispatch_cancelled'
      : kind === 'failed-retry' ? 'dispatch_busy' : 'session_expired';
    await assert.rejects(run, error => (error.code ?? error.facts?.code) === code);
    assert.equal(calls.length, kind.endsWith('-retry') ? 2 : 1);
    await executor.close();
  }
});

test('monotonic admission caps both attempts and keeps shorter bounds', async () => {
  assert.equal(workerBudget(undefined, undefined, 0), 10000);
  assert.equal(workerBudget(undefined, { deadline: 40000 }, 0), 30000);
  assert.equal(workerBudget(50, { deadline: 40000 }, 0), 50);
  assert.equal(workerBudget(undefined, { deadline: 30000 }, 29500), 500);
  let now = 0;
  const deadlines = [];
  await executeRead({ input, owner: () => 1, now: () => now, resolve: () => { now += 25; return input; },
    invoke: read => { deadlines.push(read.deadline); now = read.deadline; read.confirmedTimeout = true; return {}; } });
  assert.deepEqual(deadlines, [30000, 60000]);
});

test('actual SDK dispatch, approval and write time out once with the same operation identity', async t => {
  const target = buildFixture('F3');
  t.after(() => target.dispose());
  const before = target.revision();
  const cases = [
    ['agdf_dispatch', { skill_id: 'gate-check', working_directory: base.working_directory, presentation_language: 'de' }],
    ['agdf_approve', { kind: 'approval.record', payload: { gate: 'TP', presentation_id: crypto.randomUUID(), response: 'Approval: TP' } }],
    ['agdf_record', { kind: 'step.record', payload: { step: 'evidence', covers: 'fixture', reason: 'fixture',
      source: { path: 'fixture.md', digest: 'sha256:' + 'b'.repeat(64) } } }],
  ];
  for (const [tool, value] of cases) {
    const { calls, executor } = fixture(() => {});
    const args = tool === 'agdf_dispatch' ? value : { ...base, schema_version: '1', target_id: target.targetId,
      primary_target: target.root, working_directory: target.root, run_id: target.runId, expected_revision_id: before,
      operation_id: crypto.randomUUID(), assurance: 'cooperative_local', command: value };
    await clientRun(executor, async client => {
      const result = await client.callTool({ name: tool, arguments: args });
      assert.equal(result.isError, true);
      assert.equal(calls.length, 1, JSON.stringify(result).slice(0, 420));
      assert.equal(calls[0].operation_id, args.operation_id);
      assert.equal(target.revision(), before);
      if (tool !== 'agdf_dispatch') {
        assert.equal(result.structuredContent.operation_id, args.operation_id);
        assert.equal(result.structuredContent.outcome, 'effect_unknown');
      }
    });
  }
});

test('unresolved guard prevents repetition even after the Worker has exited', async () => {
  const { calls, executor } = fixture(worker => worker.emit('message', {
    type: 'lock', phase: 'intent', guard: {}, token: 'fixture', lock_path: 'PRIVATE' }));
  await assert.rejects(execute(executor), { code: 'dispatch_timeout' });
  assert.equal(calls.length, 1);
  await executor.close();
});

test('a folded double timeout cannot replace the original result', async () => {
  const { calls, executor } = fixture((worker, seq, args) => {
    if (seq === 1) worker.emit('message', { type: 'result',
      result: envelope(args, { marker: 'retained', next_calls: [{ tool: name, arguments: request }] }) });
  });
  await clientRun(executor, async client => {
    const reply = await client.callTool({ name, arguments: { ...base, operation: 'gate-check' } });
    assert.equal(reply.isError, undefined);
    assert.equal(reply.structuredContent.report.marker, 'retained');
    assert.deepEqual(reply.structuredContent.next_read.result.diagnostics[0], { code: 'dispatch_timeout', read_attempt: 2 });
    assert.equal(calls.length, 3);
  });
});
