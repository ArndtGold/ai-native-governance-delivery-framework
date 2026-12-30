// Actual SDK/STDIO regressions for the failed native read envelopes. Synthetic
// disposable inputs only; this does not claim host loading or human acceptance.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createOwnedRuntimeFixture } from './owned-runtime.js';
import { withStdioClient } from './helpers.js';
import { createMcpDeliveryHarness } from './delivery-harness.js';
import { clarifiedUr } from '../../core/test/planned-fixtures.js';
import { pluginRoot } from '../../../scripts/support/plugin-mcp-fixture.js';

for (const modern of [false, true]) {
 const fixture = createOwnedRuntimeFixture({ controlRuns: [], ...(modern && {
   pluginSourceRoot: process.env.AGDF_TEST_CANDIDATE_PLUGIN_ROOT ?? pluginRoot,
 }) }), root = fixture.governanceTarget;
 const env = modern ? { AGDF_CODEX_REVIEW_BIN: join(root, 'missing', 'codex'), CODEX_HOME: root } : undefined;
 try { await withStdioClient({ ...fixture, modern, env }, async client => {
  const h = await createMcpDeliveryHarness(client, root);
  const { operation_id, schema_version, assurance, ...context } = h.bound();
  // A real adapter call in both profiles must keep comparison metadata out of the blind view.
  mkdirSync(join(root, 'docs'), { recursive: true });
  const doc = join(root, 'docs', 'incident.md');
  writeFileSync(doc, '# Incident\nOpening loses the independent-marker approval.\n');
  writeFileSync(join(root, '.agdf/control/CONTEXT_GRAPH.md'), '### CG-OPENING\n[incident](../../docs/incident.md)\n');
  const lookup = { ...context, operation: 'ur-review-context', review: 'rules opening' };
  const contracts = 'plugins/agdf/meta/contracts';
  mkdirSync(join(root, contracts), { recursive: true });
  writeFileSync(join(root, '.agdf/control/SOT_REGISTRY.md'), '| Policy | ' + contracts + '/ | active | Team |\n');
  const gate = contracts + '/gate-transition.md';
  const original = readFileSync(new URL('../../../' + gate, import.meta.url), 'utf8');
  writeFileSync(join(root, gate), original);
  const rule = await h.call('agdf_inspect', { ...lookup, review: 'rules invalidation approvals' });
  assert.ok(rule.report.passages.length <= 6);
  assert.ok(rule.report.passages.some(p => p.path === gate && p.text.includes('Keep the approved source effective while editing.')
    && p.text === original.split(/\r?\n/u)[p.line - 1]));
  assert.doesNotMatch(JSON.stringify(rule), /independent-marker|CG-OPENING|incident\.md/);
  const initial = await h.call('agdf_inspect', lookup);
  assert.equal(initial.report.coverage, 'limited');
  assert.doesNotMatch(JSON.stringify(initial), /independent-marker|CG-OPENING|incident\.md/);
  const comparison = await h.call('agdf_inspect', { ...lookup, review: 'find opening' });
  assert.equal(comparison.report.authorizes, false);
  assert.ok(comparison.report.passages.some(p => p.path === 'docs/incident.md' && p.line === 2 && p.text.includes('independent-marker')));
  for (const invalid of [{ review: 'find ../../private' }, { operation: 'gate-check' }, { write: true }]) {
   const reply = await client.callTool({ name: 'agdf_inspect', arguments: { ...lookup, ...invalid } });
   assert.equal(reply.isError, true);
   assert.doesNotMatch(JSON.stringify(reply), /independent-marker/);
  }
  const request = { ...context, operation: 'authoring-inputs', bundle: true };
  const page = await h.call('agdf_inspect', request);
  const help = page.report.material_call.content_contract.larger_source_call;
  assert.equal(help.operation.kind, 'inspect.read');
  assert.equal(help.operation.read_only, true);
  assert.deepEqual(Object.keys(help.arguments).sort(), ['inputs', 'prepared_call_id']);
  assert.deepEqual(help.arguments.inputs, {});
  const originalHelp = help.recovery_only.original_call;
  assert.equal(originalHelp.arguments.primary_target, root);
  assert.equal(originalHelp.arguments.target_source, 'explicit_target');
  assert.equal(originalHelp.arguments.run_id, h.runId);
  assert.equal(originalHelp.arguments.expected_revision_id, context.expected_revision_id);
  assert.equal((await h.call(help.tool, help.arguments)).report.kind, 'material.stage');

  const malformed = { ...request }; delete malformed.primary_target; delete malformed.target_source;
  const before = readFileSync(h.state, 'utf8');
  for (let attempt = 0; attempt < 2; attempt++) {
   const rejected = await client.callTool({ name: 'agdf_inspect', arguments: malformed });
   assert.equal(rejected.isError, true, 'Repeated malformed Raw reads remain rejected; no target is inferred.');
   assert.equal(rejected.structuredContent, undefined);
   assert.match(JSON.stringify(rejected), /primary_target/u);
   assert.match(JSON.stringify(rejected), /target_source/u);
   assert.equal(readFileSync(h.state, 'utf8'), before);
  }

  const put = page.next_action.call; put.arguments.inputs = { content: clarifiedUr };
  const staged = await h.call(put.tool, put.arguments);
  const record = staged.next_action.call; record.arguments.inputs = { title: 'Bound read regression' };
  const recorded = await h.call(record.tool, record.arguments);
  assert.equal(recorded.outcome, 'accepted');
  const dispatch = recorded.next_action.call;
  assert.equal(dispatch.tool, 'agdf_dispatch');
  const pending = await h.call(dispatch.tool, dispatch.arguments);
  assert.equal(pending.continuation.phase, 'presentation_required');
  assert.match(pending.continuation.instruction, /separate prediction before revealing the draft/);
  if (modern) {
   const state = readFileSync(h.state, 'utf8');
   assert.equal(pending.next_action.operation.kind, 'ur.review');
   const step = pending.next_action.call;
   assert.equal(step.tool, 'agdf_prepare');
   const input = { ...step.arguments, inputs: { ur_review: { risk: 'material', request: 'Simplify editing.',
     rule_query: 'rules invalidation approvals', rule_path: gate, rule_line: 73 } } };
   const advisory = await h.call(step.tool, input);
   assert.equal(advisory.outcome, 'ur_review');
   assert.equal(advisory.ur_review.reason, 'isolated_host_unavailable');
   assert.equal(advisory.authorizes, false);
   assert.equal(advisory.next_action.operation.kind, 'presentation.prepare');
   assert.notEqual(advisory.next_action.call.arguments.prepared_call_id, step.arguments.prepared_call_id);
   assert.equal((await client.callTool({ name: step.tool, arguments: input })).isError, true);
   assert.equal(readFileSync(h.state, 'utf8'), state);
  } else assert.equal(pending.next_action.operation.kind, 'presentation.prepare');
  const { lookup: boundLookup, guidance } = pending.continuation.review_context;
  assert.equal(boundLookup.arguments.run_id, h.runId);
  assert.equal(boundLookup.arguments.expected_revision_id, pending.control.revision_id);
  const reviewGuide = await h.call(guidance.tool, guidance.arguments);
  assert.match(pending.continuation.instruction, /withhold reviewer input and explain the gap/i);
  assert.match(reviewGuide.report.content, /Reconcile before resuming/);
  assert.match(reviewGuide.report.content, /isolatedDynamicTools` acknowledged/);
  assert.match(reviewGuide.report.content, /opaque relays alone cannot establish the supplied text/);
  assert.match(reviewGuide.report.content, /only the same live verified thread/i);
  assert.match(reviewGuide.report.content, /only argument-free `review_input`/);
  assert.match(reviewGuide.report.content, /reconcile before a fresh blind assessment/);
  const scan = await h.call(boundLookup.tool, { ...boundLookup.arguments, review: 'find opening' });
  assert.equal(scan.report.passages[0].line, 2);
  const status = recorded.operation_status_call;
  assert.equal(status.operation.operation, 'operation-status');
  assert.equal(status.operation.module, recorded.operation_id);
  assert.deepEqual(status.arguments.inputs, {});
  const saved = status.recovery_only.original_call.arguments;
  assert.equal(saved.primary_target, root); assert.equal(saved.target_source, 'explicit_target');
  assert.equal(saved.run_id, h.runId); assert.equal(saved.expected_revision_id, context.expected_revision_id);
  const canonical = readFileSync(h.state, 'utf8');
  const observed = await h.call(status.tool, status.arguments);
  assert.equal(observed.report.status, 'recorded', JSON.stringify(observed));
  assert.equal(observed.report.operation_id, recorded.operation_id);
  assert.equal(readFileSync(h.state, 'utf8'), canonical);

  for (const args of [
   { ...status.arguments, run_id: 'wrong-run' },
   { ...status.arguments, inputs: { run_id: 'wrong-run' } },
   { ...saved, expected_revision_id: undefined },
  ]) {
   const rejected = await client.callTool({ name: 'agdf_inspect', arguments: args });
   assert.equal(rejected.isError, true);
   assert.equal(readFileSync(h.state, 'utf8'), canonical, 'No failed read repairs, revises or writes state.');
  }
  const wrongGroup = await client.callTool({ name: 'agdf_record', arguments: status.arguments });
  assert.equal(wrongGroup.isError, true); assert.equal(readFileSync(h.state, 'utf8'), canonical);
  // A genuinely unbound creation-status lookup remains supported. The offered
  // bound reference prevents accidentally turning this Run lookup into one.
  const { run_id, expected_revision_id, ...unbound } = saved;
  const creationLookup = await client.callTool({ name: 'agdf_inspect', arguments: unbound });
  assert.equal(creationLookup.structuredContent.report.available, false);
  assert.equal(creationLookup.structuredContent.report.reason, 'run_missing');
  assert.equal(readFileSync(h.state, 'utf8'), canonical);
 }); console.log(`Bound source/status reads preserve exact selectors and reject malformed envelopes (${modern ? 'modern' : 'legacy'}).`);
 } finally { fixture.dispose(); }
}
