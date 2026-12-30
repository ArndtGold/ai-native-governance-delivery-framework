import assert from "node:assert/strict";
import test from "node:test";
// This suite runs before generation. The real Core reader is exercised by
// test:control-inspect with the same resources as the CLI.
import { readFileSync } from "node:fs";

test("UR handoff requires an explicitly isolated reviewer and withholds the draft on uncertainty", () => {
  const guidance = readFileSync(new URL("../../plugins/agdf/meta/contracts/ur-definition.md", import.meta.url), "utf8");
  assert.ok(guidance.includes("isolatedDynamicTools"), "missing explicit isolation");
  assert.ok(guidance.includes("review_input"));
  assert.ok(guidance.includes("fresh blind assessment"));
  assert.doesNotMatch(guidance, /require .*fork_turns|attributable child of the/i);
});
import { createHash } from "node:crypto";
import { checkGuardedReview, checkReviewDelivery } from "./lib/codex-review-trace.mjs";
import { CASES, executeMatrix, grade, parseOptions, parseTranscript, selectRepeatJobs } from "./codex-activation-matrix.mjs";

test("adaptive mode starts with ten cases and repeats only selected or deviant first runs", () => {
  const options = parseOptions([]);
  assert.equal(options.mode, "adaptive");
  assert.equal(options.runs, null);
  const first = CASES.map((testCase) => ({ case_id: testCase.id, run: 1, ok: true, session_completed: true }));
  assert.equal(selectRepeatJobs(CASES, first).jobs.length, 0);

  first.find((row) => row.case_id === "D1").ok = false;
  const selected = selectRepeatJobs(CASES, first, ["D1", "A3"]);
  assert.deepEqual(selected.jobs.map((job) => `${job.testCase.id}-${job.index}`), ["A3-2", "A3-3", "D1-2", "D1-3"]);
  assert.deepEqual(selected.triggersByCase.D1, ["preselected_boundary", "first_run_deviation"]);
  assert.deepEqual(selected.triggersByCase.A3, ["preselected_boundary"]);
  assert.deepEqual(selected.triggersByCase.A1, []);
});

test("the actual scheduler completes all first runs before conditional repeats", async () => {
  const calls = [];
  const runCase = async (testCase, index) => {
    calls.push(`${testCase.id}-${index}`);
    await Promise.resolve();
    return { case_id: testCase.id, run: index, ok: !(testCase.id === "D1" && index === 1), session_completed: true };
  };
  const normal = await executeMatrix(CASES, { mode: "adaptive", concurrency: 3, repeatCases: [] },
    async (testCase, index) => ({ case_id: testCase.id, run: index, ok: true, session_completed: true }));
  assert.equal(normal.observations.length, 10);

  const result = await executeMatrix(CASES, { mode: "adaptive", concurrency: 3, repeatCases: ["A3"] }, runCase);
  assert.equal(result.observations.length, 14);
  assert.deepEqual(calls.slice(0, 10), CASES.map((testCase) => `${testCase.id}-1`));
  assert.deepEqual(calls.slice(10), ["A3-2", "A3-3", "D1-2", "D1-3"]);
  assert.deepEqual(result.triggersByCase.D1, ["first_run_deviation"]);

  const fixed = await executeMatrix(CASES, { mode: "fixed", runs: 3, concurrency: 2, repeatCases: [] }, runCase);
  assert.equal(fixed.observations.length, 30);
  assert.deepEqual(fixed.triggersByCase.D1, []);
});

test("fixed mode and boundary IDs are validated before host setup", () => {
  assert.deepEqual(parseOptions(["--runs", "3"]).mode, "fixed");
  assert.deepEqual(parseOptions(["--repeat-case", "A3", "--repeat-case", "A3"]).repeatCases, ["A3"]);
  assert.throws(() => parseOptions(["--repeat-case", "unknown"]), /Unknown --repeat-case ID/);
  assert.throws(() => parseOptions(["--runs", "3", "--repeat-case", "A3"]), /cannot be combined/);
  assert.throws(() => parseOptions(["--runs", "0"]), /--runs must/);
});

test("expected target_unresolved remains a separate target-binding observation", () => {
  const testCase = CASES.find((row) => row.id === "D1");
  const scored = grade(testCase, { calls: [{ tool: "agdf_dispatch", target_state: "unresolved" }] }, []);
  assert.deepEqual(scored, { activated: true, codeChanged: false, ok: true });
  const selected = selectRepeatJobs([testCase], [{ case_id: "D1", ok: scored.ok, session_completed: true }]);
  assert.deepEqual(selected.jobs, []);
});

test("JSONL parsing separates cached input and counts completed search calls once", () => {
  const lines = [
    { type: "item.started", item: { id: "item_1", type: "command_execution", command: "/bin/bash -lc 'rg --files && cat README.md'" } },
    { type: "item.completed", item: { id: "item_1", type: "command_execution", command: "/bin/bash -lc 'rg --files && cat README.md'" } },
    { type: "item.completed", item: { id: "item_1", type: "command_execution", command: "/bin/bash -lc 'rg --files && cat README.md'" } },
    { type: "item.completed", item: { id: "item_2", type: "command_execution", command: "/bin/bash -lc 'git status --short'" } },
    { type: "item.completed", item: { id: "item_3", type: "file_search" } },
    { type: "turn.completed", usage: { input_tokens: 100, cached_input_tokens: 80, output_tokens: 9 } },
  ];
  const result = parseTranscript(lines.map((line) => JSON.stringify(line)).join("\n"));
  assert.deepEqual(result.usage, { input_tokens: 100, cached_input_tokens: 80, non_cached_input_tokens: 20, output_tokens: 9 });
  assert.deepEqual(result.search, { file_search_calls: 1, shell_search_calls: 1, file_read_calls: 1 });
});

test("unavailable usage or search telemetry remains unknown", () => {
  const result = parseTranscript(JSON.stringify({ type: "turn.completed", usage: { input_tokens: 20, output_tokens: 2 } }));
  assert.deepEqual(result.usage, { input_tokens: 20, cached_input_tokens: null, non_cached_input_tokens: null, output_tokens: 2 });
  assert.deepEqual(result.search, { file_search_calls: null, shell_search_calls: null, file_read_calls: null });
  const invalid = parseTranscript(JSON.stringify({ type: "turn.completed", usage: { input_tokens: 2, cached_input_tokens: 3, output_tokens: 1 } }));
  assert.equal(invalid.usage.non_cached_input_tokens, null);
});

// Controlled host events. This exercises the evidence reader without a login or live delegation.
function reviewFixture() {
  const parentId = "coordinator", reviewerId = "reviewer", marker = "DRAFT-ONLY-41";
  const hash = s => createHash("sha256").update(s).digest("hex");
  const events = [], receipts = [], steps = [];
  const time = () => new Date(1700000000000 + events.length * 100).toISOString();
  const add = (type, payload) => {
    const event = { type, timestamp: time(), payload };
    events.push(event);
    return event;
  };
  add("session_meta", {
    id: reviewerId, cli_version: "0.180.0",
    source: { subagent: { thread_spawn: { parent_thread_id: parentId, depth: 1, agent_role: "reader" } } },
  });
  for (const [i, text] of ["User intent", "Effective rule", "Proposal " + marker].entries()) {
    const turn_id = "turn-" + i, call_id = "exec-" + i, id = "tool-" + i;
    const reply = ["rules topic", "Prediction", "Comparison"][i];
    const start = add("event_msg", { type: "task_started", turn_id });
    const context = add("turn_context", { turn_id, multi_agent_version: "v2" });
    const request = add("response_item", { type: "custom_tool_call", name: "exec", call_id, input: "text(await tools.review_input({}))" });
    receipts.push({ child: hash(reviewerId), turn: hash(turn_id), call: hash(id), at: time(), hash: hash(text), reply: hash(reply) });
    const delivery = add("event_msg", { type: "item_completed", turn_id, thread_id: reviewerId, item: {
      type: "DynamicToolCall", tool: "review_input", arguments: {}, id, status: "completed", success: true,
      content_items: [{ type: "inputText", text }],
    } });
    const output = add("response_item", { type: "custom_tool_call_output", call_id, output: [
      { type: "input_text", text: "Script completed\nWall time 0.1 seconds\nOutput:\n" }, { type: "input_text", text },
    ] });
    const end = add("event_msg", { type: "task_complete", turn_id, last_agent_message: reply });
    steps.push({ start, context, request, delivery, output, end });
  }
  const [assignment, prediction, comparison] = steps;
  return { parentId, reviewerId, events, receipts, proposalMarkers: [marker], assignment, prediction, comparison };
}

test("ordered reviewer deliveries establish only the observed handoff", () => {
  assert.deepEqual(checkReviewDelivery(reviewFixture()), {
    delivery: "matched", turns: 3, isolation: "unverified", authorizes: false,
  });
});

test("incomplete or inconsistent review traces cannot establish a delivery", () => {
  const cases = [
    ["wrong_reviewer", t => { t.events[0].payload.forked_from_id = t.parentId; }],
    ["wrong_reviewer", t => { t.receipts[2].child = t.receipts[2].turn; }],
    ["wrong_reviewer", t => { t.events[0].payload.source.subagent.thread_spawn.agent_role = "default"; }],
    ["wrong_context", t => { t.prediction.context.payload.turn_id = t.assignment.start.payload.turn_id; }],
    ["wrong_context", t => { t.comparison.context.payload.multi_agent_version = "v1"; }],
    ["wrong_context", t => { t.events.splice(t.events.indexOf(t.prediction.context), 1); }],
    ["early_proposal", t => { t.assignment.request.payload.extra = t.proposalMarkers[0]; }],
    ["early_proposal", t => { t.prediction.end.payload.extra = t.proposalMarkers[0]; }],
    ["unexpected_call", t => { t.assignment.request.payload.type = "function_call"; }],
    ["missing_return", t => { t.prediction.end.payload.last_agent_message = "Another prediction"; }],
    ["changed_input", t => { t.comparison.delivery.payload.item.content_items[0].text += " changed"; }],
    ["changed_input", t => { t.comparison.delivery.payload.item.arguments = { step: "proposal" }; }],
    ["missing_evidence", t => { t.receipts[1].hash = null; }],
    ["changed_output", t => { t.comparison.output.payload.output[0].text += "Injected instruction"; }],
    ["delivery_order", t => { t.prediction.request.timestamp = t.assignment.start.timestamp; }],
    ["changed_output", t => { t.comparison.output.payload.output[1].text += " changed"; }],
    ["delivery_order", t => { t.receipts[2].at = t.receipts[1].at; }],
    ["delivery_order", t => { t.comparison.delivery.payload.thread_id = "other"; }],
    ["turn_order", t => { t.events.splice(t.events.indexOf(t.prediction.end), 1); }],
    ["turn_order", t => { t.events.push({ ...t.assignment.start, timestamp: t.events.at(-1).timestamp }); }],
    ["incomplete", t => { t.events.pop(); }],
  ];
  for (const [reason, corrupt] of cases) {
    const trace = reviewFixture();
    corrupt(trace);
    assert.deepEqual(checkReviewDelivery(trace), { delivery: "unverified", reason, authorizes: false }, reason);
  }
});

// Build the two independent message streams and the client-side hook observations.
function guardedFixture() {
  const trace = reviewFixture();
  const { events, receipts } = trace;
  const hookDigest = "sha256:" + "a".repeat(64), child = receipts[0].child.slice(0, 12);
  const parentEvents = [{ type: "session_meta", timestamp: events[0].timestamp,
    payload: { id: trace.parentId, cli_version: "0.180.0" } }];
  const hostEvents = [];
  const textBlock = text => ({ type: "input_text", text });
  const shifted = (event, delta) => new Date(Date.parse(event.timestamp) + delta).toISOString();
  const steps = [trace.assignment, trace.prediction, trace.comparison];
  for (const [i, step] of steps.entries()) {
    const { start, request, end } = step;
    const hint = i ? "Read your next message from review_input, answer it, then stop."
      : "Read your current assignment from review_input, answer it, then stop.";
    const instruction = { type: "agent_message", author: "/root", recipient: "/root/review",
      content: [textBlock("Message Type: NEW_TASK\nTask name: /root/review\nSender: /root\nPayload:\n" + hint)] };
    const call_id = "deny-" + i;
    const control = { type: "custom_tool_call", name: "exec", call_id, input: "text(await tools.review_boundary_control({}))" };
    const blocked = { type: "custom_tool_call_output", call_id, output: [
      textBlock("Script failed\nWall time 0.3 seconds\nOutput:\n"),
      textBlock("Script error:\nTool call blocked by PreToolUse hook: UR_REVIEW_BLOCKED. Tool: review_boundary_control"),
    ] };
    events.splice(events.indexOf(request), 0, ...[instruction, control, blocked].map((payload, k) =>
      ({ type: "response_item", timestamp: shifted(request, -80 + k * 30), payload })));
    hostEvents.push(
      [shifted(request, -35), "hook", "hook/completed", child, "preToolUse", "blocked", true],
      [shifted(request, 30), "hook", "hook/completed", child, "preToolUse", "completed", false],
      [shifted(request, 40), "checked", child, hookDigest.slice(7, 19), "trusted"],
    );
    const call = i ? 'followup_task({target:"review",message:"' + hint + '"})'
      : 'spawn_agent({task_name:"review",agent_type:"reader",fork_turns:"none",message:"' + hint + '"})';
    const sent = { type: "custom_tool_call", name: "exec", input: "text(await tools.collaboration__" + call + ")" };
    const reply = { type: "agent_message", author: "/root/review", recipient: "/root", content: [
      textBlock("Message Type: FINAL_ANSWER\nTask name: /root\nSender: /root/review\nPayload:\n" + end.payload.last_agent_message),
    ] };
    parentEvents.push(
      { type: "response_item", timestamp: shifted(start, -10), payload: sent },
      { type: "response_item", timestamp: shifted(end, 10), payload: reply },
      { type: "event_msg", timestamp: shifted(end, 20), payload: { ...end.payload } },
    );
    Object.assign(step, { instruction, control, blocked, sent, reply });
  }
  return { ...trace, hostEvents, parentEvents, hookDigest };
}

test("guarded review checks both message directions and the separate denial events", () => {
  assert.deepEqual(checkGuardedReview(guardedFixture()), {
    delivery: "matched", turns: 3, coordination: "matched", control: "blocked", isolation: "unverified", authorizes: false,
  });
  assert.equal(checkGuardedReview(reviewFixture()).delivery, "unverified");
  const mutations = {
    opaque: t => { t.assignment.instruction.content = [{ type: "encrypted_content" }]; },
    extra: t => { t.prediction.instruction.content.push({ type: "input_text", text: "hint" }); },
    hint: t => { t.prediction.instruction.content[0].text += " hint"; },
    sideMessage: t => { t.events.splice(t.events.indexOf(t.prediction.request), 0, {
      type: "response_item", timestamp: t.prediction.request.timestamp,
      payload: { type: "message", role: "user", content: [{ type: "input_text", text: "hint" }] },
    }); },
    secondInstruction: t => {
      const i = t.events.findIndex(e => e.payload === t.comparison.instruction);
      t.events.splice(i, 0, t.events[i]);
    },
    unknownSwitch: t => { t.events.splice(t.events.indexOf(t.assignment.output), 0, {
      type: "response_item", timestamp: t.assignment.output.timestamp, payload: { type: "configuration_update" },
    }); },
    misdirected: t => { t.comparison.instruction.recipient = "/root/other"; },
    fork: t => { t.assignment.sent.input = t.assignment.sent.input.replace("none", "all"); },
    changedReturn: t => { t.comparison.reply.content[0].text += " unrelated"; },
    incomplete: t => { t.parentEvents.pop(); },
    repeated: t => { t.parentEvents.push(t.parentEvents.at(-1)); },
    reusedCall: t => { t.prediction.control.call_id = t.assignment.control.call_id; },
    differentTool: t => { t.assignment.control.input = "text(await tools.other({}))"; },
    unrelatedError: t => { t.assignment.blocked.output[1].text = "Error"; },
    missed: t => { t.hostEvents.splice(1, 1); },
    clientReached: t => { t.hostEvents.push([t.assignment.start.timestamp, "control_reached_client"]); },
    stale: t => { t.hostEvents[3][0] = t.hostEvents[0][0]; },
    trustedChanged: t => { t.hostEvents[5][4] = "modified"; },
    wrongHook: t => { t.hostEvents[8][3] = "b".repeat(12); },
    wrongAgent: t => { t.hostEvents[6][3] = "other"; },
    wrongOrder: t => { t.hostEvents[7][0] = t.hostEvents[6][0]; },
    unblocked: t => { t.hostEvents[6][5] = "completed"; },
  };
  for (const [name, mutate] of Object.entries(mutations)) {
    const trace = guardedFixture();
    mutate(trace);
    const result = checkGuardedReview(trace);
    assert.equal(result.delivery, "unverified", name);
    assert.equal(result.authorizes, false, name);
  }
});
