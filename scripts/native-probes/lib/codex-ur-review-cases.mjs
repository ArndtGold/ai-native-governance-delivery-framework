// In-memory App Server wire fixture. It never starts a model or a second agent.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { EventEmitter } from "node:events";
import { mkdtempSync, mkdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PassThrough } from "node:stream";
import test from "node:test";
import { createCodexUrReview } from "../../../packages/cli/lib/host-adapters/codex/ur-review.js";
import { createReviewStep } from "../../../packages/mcp-server/src/codex-review.js";
import { createCodexReviewHost } from "../../../packages/cli/lib/host-adapters/codex/review-host.js";
import { inspectUrReviewContext } from "../../../packages/core/lib/control-inspect/ur-review-context.js";
import { fixture, treeBytes } from "../../../packages/core/test/control-cockpit-fixtures.js";

const hash = value => "sha256:" + createHash("sha256").update(value).digest("hex");
const goal = "Simplify editing", draft = "DRAFT_8: opening invalidates approval", rule = "Editing preserves approval.";
const prediction = { outcome: "simpler editing", constraints: "preserve", failure: "open and abandon loses approval" };
const comparison = { comparison: "Opening loses approval even without a saved change." };

function wire(t, { mutate = () => {}, replies = [prediction, comparison], lookup = () => null,
  check = () => true, timeoutMs = 1000, startReply = "first" } = {}) {
  const cwd = realpathSync(mkdtempSync(join(tmpdir(), "ur-wire-")));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const server = Object.assign(new EventEmitter(), { stdin: new PassThrough(), stdout: new PassThrough() });
  const thread = { id: "reader", cwd, ephemeral: true, cliVersion: "0.180.0", model: "fixture", modelProvider: "local",
    parentThreadId: null, forkedFromId: null, attachedToThreadId: null, path: null, environments: [], turns: [], preview: "" };
  const sent = [], delivered = [], questions = [];
  let turn = 0, info, item;
  function emit(message) {
    const action = mutate(message, turn);
    if (action === "drop") return;
    const line = JSON.stringify(message) + "\n";
    server.stdout.write(action === "duplicate" ? line + line : line);
  }
  const notify = (method, params) => emit({ method, params });
  const completed = item => notify("item/completed", { ...info, item });
  server.stdin.on("data", chunk => queueMicrotask(() => {
    const message = JSON.parse(chunk.toString());
    const { method, id, params, result } = message;
    sent.push(message);
    const respond = result => emit({ id, result });
    switch (method) {
      case "initialize": return respond({ userAgent: "agdf_ur_review/0.180.0 (fixture)" });
      case "initialized": return;
      case "thread/start":
        return respond({ thread, cwd, isolatedDynamicTools: true, instructionSources: [], runtimeWorkspaceRoots: [],
          approvalPolicy: "never", model: thread.model, modelProvider: thread.modelProvider,
          sandbox: { type: "readOnly", networkAccess: false } });
      case "thread/read": return respond({ thread });
      case "thread/unsubscribe": return respond({ status: "unsubscribed" });
      case "turn/start": {
        const turnId = "turn-" + ++turn;
        info = { threadId: thread.id, turnId };
        if (startReply === "first") respond({ turn: { id: turnId } });
        notify("turn/started", { threadId: thread.id, turn: { id: turnId } });
        if (startReply === "afterStart") respond({ turn: { id: turnId } });
        notify("item/started", { ...info, item: { type: "userMessage", content: params.input } });
        completed({ type: "userMessage", content: params.input });
        if (startReply === "afterPrompt") respond({ turn: { id: turnId } });
        item = { type: "dynamicToolCall", tool: "review_input", namespace: null, arguments: {}, id: "call-" + turn };
        notify("item/started", { ...info, item });
        emit({ id: 100 + turn, method: "item/tool/call", params: { ...info, callId: item.id,
          tool: item.tool, namespace: null, arguments: {} } });
        return;
      }
      case undefined:
        assert.equal(id, 100 + turn);
        delivered.push(JSON.parse(result.contentItems[0].text));
        completed({ ...item, success: true, status: "completed", contentItems: result.contentItems });
        completed({ type: "agentMessage", phase: "final_answer", text: JSON.stringify(replies[turn - 1]) });
        notify("turn/completed", { threadId: thread.id, turn: { id: info.turnId, status: "completed" } });
        return;
      default: assert.fail("unexpected request " + method);
    }
  }));
  const binding = { coordinatorId: "author", assignmentId: "one", targetId: "target", worktree: "here", runId: "run",
    revisionId: "v1", requestDigest: hash(goal), draftDigest: hash(draft), ruleDigest: hash(rule),
    model: thread.model, modelProvider: thread.modelProvider };
  let client;
  return { get client() {
    return client ??= createCodexUrReview({ server, cwd, binding, check, timeoutMs,
      lookup(question) { questions.push(question); return lookup(question); },
      admit: source => source.text !== "WITHHELD" });
  }, sent, delivered, questions, notify, server, cwd };
}

for (const startReply of ["afterStart", "afterPrompt"]) test("UR joins the start reply with earlier events: " + startReply, async t => {
  const { client, delivered } = wire(t, { startReply });
  assert.deepEqual(await client.predict(goal), prediction);
  assert.deepEqual(delivered, [{ request: goal }]);
  assert.deepEqual(await client.compare(draft, rule), comparison);
  assert.equal(delivered.length, 2);
  await client.close();
});

for (const [reason, mutate] of Object.entries({
  foreignThread: m => { if (m.method === "turn/started") m.params.threadId = "other"; },
  mismatchedTurn: m => { if (m.result?.turn) m.result.turn.id = "different"; },
  duplicateEvent: m => m.method === "turn/started" && "duplicate",
  injectedPrompt: m => { if (m.params?.item?.type === "userMessage") m.params.item.content = [{ text: draft }]; },
  duplicatePrompt: m => m.method === "item/started" && m.params.item.type === "userMessage" && "duplicate",
  missingPromptStart: m => m.method === "item/started" && m.params.item.type === "userMessage" && "drop",
  foreignPrompt: m => { if (m.params?.item?.type === "userMessage") m.params.turnId = "other"; },
  missingReply: m => m.result?.turn && "drop",
})) test("early start notification alone never releases UR input: " + reason, async t => {
  const { client, delivered } = wire(t, { startReply: "afterPrompt", mutate });
  await assert.rejects(client.predict(goal), /review_unconfirmed/);
  assert.deepEqual(delivered, []);
  await assert.rejects(client.close(), /retirement_unconfirmed/);
});

test("isolated UR exchanges relay the exact question to Core before comparison and permit only a bound draft correction", async t => {
  const project = fixture({ title: "DRAFT_8" });
  t.after(() => project.close());
  mkdirSync(join(project.root, "plugins/agdf/meta/contracts"), { recursive: true });
  writeFileSync(join(project.root, "plugins/agdf/meta/contracts/gate-transition.md"), rule);
  writeFileSync(join(project.root, ".agdf/control/SOT_REGISTRY.md"), "| Policy | plugins/agdf/meta/contracts/ | active | Team |\n");
  const before = treeBytes(project.root);
  const { client, sent, questions, delivered } = wire(t, {
    replies: [{ question: "rules Editing" }, prediction, { question: "find editing" }, comparison, comparison],
    lookup: review => inspectUrReviewContext(project.root, { ...project.binding(), review }, {
      readContract: name => name === "gate-transition" ? { ok: true, content: rule } : { ok: false },
    }),
  });
  assert.throws(() => client.compare(draft, rule), /unexpected_draft/);
  const pending = client.predict(goal);
  assert.throws(() => client.compare(draft, rule));
  assert.deepEqual(await pending, prediction);
  const start = sent.find(m => m.method === "thread/start").params;
  assert.equal(start.isolatedDynamicTools, true);
  assert.equal(start.ephemeral, true);
  assert.deepEqual(start.environments, []);
  assert.deepEqual(start.dynamicTools.map(tool => tool.name), ["review_input"]);
  assert.doesNotMatch(JSON.stringify(sent), /DRAFT_8/);
  assert.deepEqual(delivered, [{ request: goal }, { passages: [rule], coverage: "limited" }]);
  assert.throws(() => client.compare(draft, "changed rule"));
  assert.throws(() => client.compare(draft + "!", rule));
  assert.deepEqual(await client.compare(draft, rule), comparison);
  assert.deepEqual(questions, ["rules Editing", "find editing"]);
  assert.deepEqual(delivered[2], { draft, effectiveRule: rule });
  const edit = "Preserve approvals";
  const revision = { revisionId: "v2", draftDigest: hash(edit) };
  assert.throws(() => client.compare(edit, rule, { ...revision, runId: "foreign" }));
  await client.compare(edit, rule, revision);
  assert.throws(() => client.compare(edit, rule, revision));
  assert.equal(sent.filter(m => m.method === "thread/start").length, 1);
  for (const turn of sent.filter(m => m.method === "turn/start")) {
    assert.equal(turn.params.threadId, "reader");
    assert.deepEqual(turn.params.environments, []);
  }
  assert.equal(client.status().receipts.at(-1).revisionId, "v2");
  assert.doesNotMatch(JSON.stringify(client.status()), /DRAFT_8|Editing preserves/);
  await client.close();
  assert.equal(client.status().state, "closed");
  assert.deepEqual(treeBytes(project.root), before);
});

for (const [reason, change] of Object.entries({
  ignored: r => { r.isolatedDynamicTools = false; },
  missing: r => { delete r.isolatedDynamicTools; },
  parent: r => { r.thread.parentThreadId = "author"; },
  fork: r => { r.thread.forkedFromId = "author"; },
  reused: r => { r.thread.id = "author"; },
  inherited: r => { r.instructionSources = ["AGENTS.md"]; },
  verdict: r => { r.baseInstructions = "approve"; },
  extraTool: r => { r.dynamicTools = [{ name: "review_input" }, { name: "list_agents" }]; },
  environment: r => { r.thread.environments = ["project"]; },
  root: r => { r.runtimeWorkspaceRoots = ["/"]; },
  network: r => { r.sandbox.networkAccess = true; },
  model: r => { r.thread.model = "other"; },
})) test("no input on failed UR preflight: " + reason, async t => {
  const { client, delivered, sent } = wire(t, { mutate: m => { if (m.result?.isolatedDynamicTools) change(m.result); } });
  await assert.rejects(client.predict(goal), /review_unconfirmed/);
  assert.deepEqual(delivered, []);
  assert.equal(sent.some(m => m.method === "turn/start"), false);
  await client.close();
  assert.equal(client.status().state, "unconfirmed");
});

for (const [reason, mutate] of Object.entries({
  foreign: m => { if (m.method === "item/tool/call") m.params.threadId = "other"; },
  arguments: m => { if (m.method === "item/tool/call") m.params.arguments = { path: "secret" }; },
  delegation: m => { if (m.method === "item/tool/call") m.params.tool = "list_agents"; },
  duplicate: m => m.method === "item/tool/call" && "duplicate",
  reordered: m => m.method === "turn/started" && "drop",
  missing: m => m.method === "item/started" && "drop",
  substituted: m => { if (m.params?.item?.contentItems) m.params.item.contentItems = [{ type: "inputText", text: draft }]; },
  interrupted: m => { if (m.method === "turn/completed") m.params.turn.status = "interrupted"; },
  duplicateReturn: m => m.method === "turn/completed" && "duplicate",
  timeout: m => m.method === "turn/completed" && "drop",
})) test("disputed UR delivery cannot release the draft: " + reason, async t => {
  const { client, sent, delivered } = wire(t, { mutate, timeoutMs: 100 });
  await assert.rejects(client.predict(goal), /review_unconfirmed/);
  for (let i = 0; i < 2; i++) {
    assert.equal(client.status().state, "unconfirmed");
    assert.throws(() => client.predict(goal));
    assert.throws(() => client.compare(draft, rule));
  }
  assert.equal(sent.filter(m => m.method === "thread/start").length, 1);
  assert.doesNotMatch(JSON.stringify(delivered), /DRAFT_8/);
  await assert.rejects(client.close(), /retirement_unconfirmed/);
});

test("questions, partial and combined replies never establish a prediction", async t => {
  for (const reply of [{ question: "find draft" }, { question: "rules editing", ...prediction },
    { ...prediction, failure: " " }, { ...prediction, ...comparison }]) {
    const { client, questions } = wire(t, { replies: [reply] });
    await assert.rejects(client.predict(goal));
    assert.deepEqual(questions, []);
    assert.throws(() => client.compare(draft, rule));
    await client.close();
  }
});

test("late exposure or loss between turns invalidates the original assignment", async t => {
  for (const trigger of ["thread/compacted", "thread/settings/updated", "exit", "guard"]) {
    let current = true;
    const { client, server, notify, delivered } = wire(t, { check: () => current });
    await client.predict(goal);
    if (trigger === "guard") current = false;
    else if (trigger === "exit") server.emit("exit");
    else notify(trigger, { threadId: "reader" });
    await assert.rejects(client.compare(draft, rule));
    assert.equal(client.status().state, "unconfirmed");
    assert.equal(client.status().authorizes, false);
    assert.deepEqual(delivered, [{ request: goal }]);
    if (trigger === "guard") await client.close();
    else await assert.rejects(client.close());
  }
});

function automatic(t, options = {}) {
  const { server, cwd, delivered, sent } = wire(t, options);
  const original = { state: "ready", authorizes: false, call: { tool: "agdf_prepare",
    arguments: { prepared_call_id: "original", inputs: {} } }, operation: { kind: "presentation.prepare", gate: "UR" } };
  const lookup = { arguments: { operation: "ur-review-context", run_id: "run", expected_revision_id: "v1" } };
  const continuation = { control_transport: "typed_mcp", phase: "presentation_required", run_id: "run",
    revision_id: "v1", review_context: { lookup } };
  const row = { path: "registered", digest: hash(rule), line: 42, status: "registered_contract", text: rule };
  const source = { draft, identity: "snapshot", binding: { runId: "run", revisionId: "v1", targetId: "target", worktree: "here" },
    check() {}, lookup: () => ({ available: true, authorizes: false, passages: [row] }) };
  let opens = 0, closed = 0;
  const step = createReviewStep(() => createCodexReviewHost({ readReviewAssignment: () => source, open() {
    opens++;
    return { server, cwd, model: "fixture", modelProvider: "local", close() { closed++; } };
  } }));
  t.after(() => step.close());
  function offer(overrides = {}) {
    const output = { continuation, next_action: original, ...overrides };
    step.offer(output);
    return output.next_action;
  }
  const input = { risk: "material", request: goal, rule_query: "rules Editing", rule_path: row.path, rule_line: row.line };
  const handle = (action, ur_review = input) => step.handle(action.call.tool, { ...action.call.arguments, inputs: { ur_review } });
  return { offer, handle, original, input, continuation, source, row, delivered, sent, counts: () => [opens, closed] };
}

test("Codex automatic UR step isolates the prediction and restores the original presentation unchanged", async t => {
  const a = automatic(t, { replies: [{ question: "rules Editing" }, prediction, comparison] });
  const action = a.offer();
  assert.equal(action.operation.kind, "ur.review");
  assert.deepEqual(a.counts(), [0, 0]);
  const { structuredContent: result } = await a.handle(action);
  assert.deepEqual(a.delivered, [{ request: goal }, { passages: [rule], coverage: "limited" }, { draft, effectiveRule: rule }]);
  assert.equal(result.ur_review.status, "compared");
  assert.deepEqual(result.next_action.call, a.original.call);
  assert.equal(result.authorizes, false);
  assert.deepEqual(result.ur_review.receipts.map(e => e.phase), ["predicting", "predicting", "comparing"]);
  assert.equal(a.sent.at(-1).method, "thread/unsubscribe");
  assert.equal(await a.handle(action), null);
  assert.equal((await a.handle(a.offer())).structuredContent.ur_review.reason, "reconcile_before_retry");
  assert.deepEqual(a.counts(), [1, 1]);
});

test("views, routine changes, missing intent, bad evidence and stale forms never launch a reviewer", async t => {
  const a = automatic(t);
  for (const override of [{ terminal: true }, { continuation: {} },
    { continuation: { ...a.continuation, phase: "approved" } },
    { continuation: { ...a.continuation, revision_id: "other" } }]) assert.equal(a.offer(override), a.original);
  for (const input of [{ risk: "routine" }, { risk: "unavailable" }, { ...a.input, request: draft },
    { ...a.input, rule_line: 17 }, { ...a.input, command: "untrusted" }]) {
    const reply = await a.handle(a.offer(), input);
    assert.deepEqual(reply.structuredContent.next_action.call, a.original.call);
    assert.notEqual(reply.structuredContent.ur_review.status, "compared");
  }
  const action = a.offer();
  a.source.identity = "changed";
  assert.equal((await a.handle(action)).structuredContent.next_action.call, null);
  assert.deepEqual(a.counts(), [0, 0]);
});

test("an approved-source revision compares only the separate proposed bytes", async t => {
  const a = automatic(t);
  const action = a.offer({ continuation: { ...a.continuation, phase: "source_revision_preparation", source_gate: "UR" } });
  const { structuredContent: result } = await a.handle(action, { ...a.input, proposal: "Exact replacement" });
  assert.equal(result.ur_review.draftDigest, hash("Exact replacement"));
  assert.deepEqual(a.delivered, [{ request: goal }, { draft: "Exact replacement", effectiveRule: rule }]);
});

for (const fault of ["ack", "rule", "partial"]) test("automatic review fails closed on " + fault, async t => {
  const a = automatic(t, { replies: fault === "partial" ? [{ outcome: "no prediction" }] : [prediction, comparison],
    mutate(message) {
      if (fault === "ack" && message.result?.isolatedDynamicTools) message.result.isolatedDynamicTools = false;
      if (fault === "rule" && message.method === "turn/completed") a.row.digest = hash("source changed");
    } });
  const { structuredContent: result } = await a.handle(a.offer());
  assert.equal(result.ur_review.status, "unverified");
  assert.equal(result.authorizes, false);
  assert.deepEqual(a.delivered, fault === "ack" ? [] : [{ request: goal }]);
  assert.deepEqual(a.counts(), [1, 1]);
});
