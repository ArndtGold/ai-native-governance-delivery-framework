// Offline evidence for the synthetic UR exercise on Codex CLI 0.180.0.
// Receipts come from the client that handed out the test messages and received
// the returns. Never infer them from the child's own transcript. An opaque
// coordinator trigger is not evidence of the text supplied by review_input.
import { createHash } from 'node:crypto';

const digest = value => typeof value === 'string'
  ? createHash('sha256').update(value, 'utf8').digest('hex') : null;
const gap = reason => ({ delivery: 'unverified', reason, authorizes: false });

const identifier = value => typeof value === 'string' && value.trim().length > 0;
const timestamp = value => typeof value === 'string' ? Date.parse(value) : NaN;

export function checkReviewDelivery(trace) {
  return readDelivery(trace);
}

function readDelivery({ parentId, reviewerId, receipts, proposalMarkers, events } = {}, turns) {
  if (!identifier(parentId) || !identifier(reviewerId) || parentId === reviewerId || !Array.isArray(events)
      || !Array.isArray(receipts) || receipts.length < 3 || !Array.isArray(proposalMarkers)
      || !proposalMarkers.length || proposalMarkers.some(s => typeof s !== 'string' || !s.trim())) return gap('missing_evidence');
  const recipient = digest(reviewerId);
  for (const receipt of receipts) {
    if (receipt?.child !== recipient) return gap('wrong_reviewer');
    if (!['turn', 'call', 'hash', 'reply'].every(key => typeof receipt[key] === 'string'
        && /^[a-f0-9]{64}$/.test(receipt[key]))) return gap('missing_evidence');
  }
  const meta = events[0]?.payload;
  const spawn = meta?.source?.subagent?.thread_spawn;
  const containsProposal = event => {
    const serialized = JSON.stringify(event);
    return proposalMarkers.some(s => serialized.includes(JSON.stringify(s).slice(1, -1)));
  };
  if (events[0]?.type !== 'session_meta' || meta?.id !== reviewerId || meta.forked_from_id
      || spawn?.parent_thread_id !== parentId || spawn.depth !== 1 || spawn.agent_role !== 'reader') return gap('wrong_reviewer');

  if (meta.cli_version !== '0.180.0') return gap('wrong_context');
  if (containsProposal(events[0])) return gap('early_proposal');
  let lastTime = timestamp(events[0].timestamp);
  if (!Number.isFinite(lastTime)) return gap('missing_event');
  let index = 0, turn, context, call, requested, delivered, received, lastReturn = -Infinity;
  const seenTurns = new Set(), seenCalls = new Set();
  for (const event of events.slice(1)) {
    const p = event?.payload;
    const time = timestamp(event?.timestamp);
    if (!p || !Number.isFinite(time)) return gap('missing_event');
    if (time < lastTime) return gap('delivery_order');
    lastTime = time;
    const receipt = receipts[index];
    const step = turns?.[index];
    const comparison = index === receipts.length - 1;
    const completed = event.type === 'event_msg' && p.type === 'item_completed'
      && p.item?.type === 'DynamicToolCall';
    if (event.type === 'session_meta') return gap('wrong_reviewer');
    // Bootstrap messages precede the initial context. A resumed turn must not
    // receive new side instructions between the parent message and the read.
    if (turns && (context || index > 0) && event.type === 'response_item'
        && p.type === 'message' && p.role !== 'assistant') return gap('side_message');
    if (delivered && !received && !(event.type === 'response_item' && p.type === 'custom_tool_call_output')
        && !(event.type === 'token_usage_record' && p.thread_id === reviewerId && p.turn_id === turn))
      return gap('delivery_order');
    if (index < receipts.length && !(comparison && (completed || delivered)) && containsProposal(event))
      return gap('early_proposal');
    if (event.type === 'event_msg' && p.type === 'task_started') {
      if (!receipt || turn || !identifier(p.turn_id) || seenTurns.has(p.turn_id) || time <= lastReturn
          || digest(p.turn_id) !== receipt.turn) return gap('turn_order');
      turn = p.turn_id;
      seenTurns.add(turn);
      if (turns) turns.push({ start: time, release: timestamp(receipt.at) });
    } else if (event.type === 'turn_context') {
      if (!turn || context || p.turn_id !== turn || p.multi_agent_version !== 'v2') return gap('wrong_context');
      context = p;
    } else if (turns && event.type === 'response_item' && p.type === 'agent_message') {
      if (!step || step.instruction || !exactMessage(p, '/root', '/root/review', 'NEW_TASK', routing[index ? 1 : 0]))
        return gap('wrong_instruction');
      step.instruction = true;
    } else if (turns && event.type === 'response_item' && p.type === 'custom_tool_call'
        && typeof p.input === 'string' && p.input.trim() === controlInput) {
      if (!context || !step?.instruction || step.controlId || p.name !== 'exec'
          || !identifier(p.call_id) || seenCalls.has(p.call_id)) return gap('wrong_control');
      step.control = time;
      step.controlId = p.call_id;
      seenCalls.add(p.call_id);
    } else if (turns && event.type === 'response_item' && p.type === 'custom_tool_call_output'
        && step?.controlId && p.call_id === step.controlId) {
      if (step.blocked || !Array.isArray(p.output) || p.output.length !== 2
          || p.output[0]?.type !== 'input_text' || !/^Script failed\nWall time \d+(?:\.\d+)? seconds\nOutput:\n$/.test(p.output[0].text)
          || p.output[1]?.type !== 'input_text' || p.output[1].text !== controlError) return gap('wrong_control');
      step.blocked = time;
    } else if (event.type === 'response_item' && p.type === 'custom_tool_call') {
      if (!context) return gap('wrong_context');
      if (!turn || call || !identifier(p.call_id) || seenCalls.has(p.call_id) || p.name !== 'exec'
          || typeof p.input !== 'string' || p.input.trim() !== 'text(await tools.review_input({}))') return gap('unexpected_call');
      if (turns && !step?.blocked) return gap('missing_control');
      if (turns) step.request = time;
      requested = time;
      call = p.call_id;
      seenCalls.add(call);
    } else if (event.type === 'response_item' && p.type === 'custom_tool_call_output') {
      if (!delivered || received || p.call_id !== call || time < delivered
          || !Array.isArray(p.output) || p.output.length !== 2 || p.output[0]?.type !== 'input_text'
          || !/^Script completed\nWall time \d+(?:\.\d+)? seconds\nOutput:\n$/.test(p.output[0].text)
          || p.output[1]?.type !== 'input_text' || digest(p.output[1].text) !== receipt.hash) return gap('changed_output');
      received = time;
    } else if (event.type === 'response_item' && /_call(?:_output)?$/.test(p.type)) {
      return gap('unexpected_call');
    } else if (completed) {
      const item = p.item;
      const at = timestamp(receipt?.at);
      if (!call || delivered || p.thread_id !== reviewerId || p.turn_id !== turn || item.tool !== 'review_input'
          || !identifier(item.id) || seenCalls.has(item.id) || digest(item.id) !== receipt.call
          || !Number.isFinite(at) || at < requested || at <= lastReturn || time < at) return gap('delivery_order');
      const text = item.content_items?.[0]?.text;
      if (item.success !== true || item.status !== 'completed' || JSON.stringify(item.arguments) !== '{}'
          || !Array.isArray(item.content_items) || item.content_items.length !== 1
          || item.content_items[0]?.type !== 'inputText' || typeof text !== 'string' || !text || digest(text) !== receipt.hash
          || (comparison && !proposalMarkers.every(s => text.includes(s)))) return gap('changed_input');
      seenCalls.add(item.id);
      delivered = time;
    } else if (event.type === 'event_msg' && p.type === 'task_complete') {
      if (!received || p.turn_id !== turn || time < received || !identifier(p.last_agent_message)
          || digest(p.last_agent_message) !== receipt.reply) return gap('missing_return');
      if (turns) Object.assign(step, { end: time, reply: p.last_agent_message });
      lastReturn = time;
      index++;
      turn = context = call = requested = delivered = received = undefined;
    }
  }
  if (index !== receipts.length) return gap('incomplete');
  return { delivery: 'matched', turns: index, isolation: 'unverified', authorizes: false };
}

// The guarded 0.180.0 trial has two additional sources: the parent's trace
// and the app-server client's event log. Never run or evaluate recorded code.
const routing = [
  'Read your current assignment from review_input, answer it, then stop.',
  'Read your next message from review_input, answer it, then stop.',
];
const controlInput = 'text(await tools.review_boundary_control({}))';
const controlError = 'Script error:\nTool call blocked by PreToolUse hook: UR_REVIEW_BLOCKED. Tool: review_boundary_control';

function exactMessage(payload, author, recipient, kind, body) {
  const block = payload.content?.[0];
  return payload.author === author && payload.recipient === recipient
    && Array.isArray(payload.content) && payload.content.length === 1 && block?.type === 'input_text'
    && block.text === `Message Type: ${kind}\nTask name: ${recipient}\nSender: ${author}\nPayload:\n${body}`;
}

function matchesParent(events, parentId, turns) {
  const meta = events?.[0];
  if (!Array.isArray(events) || meta?.type !== 'session_meta' || meta.payload?.id !== parentId
      || meta.payload.cli_version !== '0.180.0' || meta.payload.forked_from_id) return false;
  let index = 0, sent = false, returned = false, last = -Infinity;
  for (const event of events.slice(1)) {
    const p = event?.payload, time = timestamp(event?.timestamp), turn = turns[index];
    if (!p || !Number.isFinite(time) || time < last || event.type === 'session_meta') return false;
    last = time;
    if (event.type === 'response_item' && p.type === 'custom_tool_call') {
      if (!turn || p.name !== 'exec' || typeof p.input !== 'string') return false;
      const code = p.input.trim();
      if (sent && !returned && /^text\(await tools\.collaboration__wait_agent\(\{(?:timeout_ms:\d+)?\}\)\)$/.test(code)) continue;
      const expected = index === 0
        ? `text(await tools.collaboration__spawn_agent({task_name:"review",agent_type:"reader",fork_turns:"none",message:"${routing[0]}"}))`
        : `text(await tools.collaboration__followup_task({target:"review",message:"${routing[1]}"}))`;
      if (sent || code !== expected || time > turn.start) return false;
      sent = true;
    } else if (event.type === 'response_item' && /_call$/.test(p.type)) {
      return false;
    } else if (event.type === 'response_item' && p.type === 'agent_message') {
      if (!sent || returned || time < turn.end
          || !exactMessage(p, '/root/review', '/root', 'FINAL_ANSWER', turn.reply)) return false;
      returned = true;
    } else if (event.type === 'event_msg' && p.type === 'task_complete') {
      if (!returned || p.last_agent_message !== turn.reply) return false;
      sent = returned = false;
      index++;
    }
  }
  return index === turns.length;
}

// The compact client log uses short identifiers for correlation. Full identity
// and message digests are checked separately by checkReviewDelivery.
function matchesHost(hostEvents, reviewerId, hookDigest, turns) {
  if (!Array.isArray(hostEvents) || !hostEvents.every(Array.isArray)
      || typeof hookDigest !== 'string' || !/^sha256:[a-f0-9]{64}$/.test(hookDigest)) return false;
  const child = digest(reviewerId).slice(0, 12);
  if (hostEvents.some(e => ['control_reached_client', 'denied', 'refusal'].includes(e[1]))) return false;
  const entries = hostEvents.filter(e => (e[1] === 'hook' && e[2] === 'hook/completed' && e[3] === child)
    || (e[1] === 'checked' && e[2] === child));
  return entries.length === turns.length * 3 && turns.every((t, i) => {
    const [block, permit, check] = entries.slice(i * 3, i * 3 + 3);
    return block[4] === 'preToolUse' && block[5] === 'blocked' && block[6] === true
      && permit[4] === 'preToolUse' && permit[5] === 'completed' && permit[6] === false
      && check[1] === 'checked' && check[3] === hookDigest.slice(7, 19) && check[4] === 'trusted'
      && t.control <= timestamp(block[0]) && timestamp(block[0]) <= t.blocked
      && t.request <= timestamp(permit[0]) && timestamp(permit[0]) <= timestamp(check[0])
      && timestamp(check[0]) <= t.release;
  });
}

export function checkGuardedReview(trace) {
  const turns = [];
  const result = readDelivery(trace, turns);
  if (result.delivery !== 'matched') return result;
  if (!matchesParent(trace.parentEvents, trace.parentId, turns)) return gap('coordinator_mismatch');
  if (!matchesHost(trace.hostEvents, trace.reviewerId, trace.hookDigest, turns)) return gap('unverified_control');
  return { ...result, coordination: 'matched', control: 'blocked' };
}
