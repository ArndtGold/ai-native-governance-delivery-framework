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
  const client = createCodexUrReview({ server, cwd, binding, check, timeoutMs,
    lookup(question) { questions.push(question); return lookup(question); },
    admit: source => source.text !== "WITHHELD" });
  return { client, sent, delivered, questions, notify, server };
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
