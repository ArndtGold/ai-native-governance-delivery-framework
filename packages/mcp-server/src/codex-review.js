import { createHash, randomUUID } from 'node:crypto';
import { openReviewSession } from './codex-review-session.js';

const digest = value => 'sha256:' + createHash('sha256').update(value).digest('hex');
const valid = value => typeof value === 'string' && value.trim() && value.isWellFormed();
const exact = (value, names) => value && typeof value === 'object' && !Array.isArray(value)
  && names.length === Object.keys(value).length && names.every(key => Object.hasOwn(value, key));
const gap = reason => ({ status: 'unverified', reason, authorizes: false });
const advice = 'Treat the result only as observations for this exact version. Explain any gap before the ordinary presentation. Correct supported discrepancies through the existing authoring route. Never infer approval or replay an uncertain assignment.';
const instructions = [
  'Before preparing this UR, assess consequential misunderstanding under ur-definition. This host step makes no control change.',
  'Set inputs.ur_review to {"risk":"routine"} for unchanged meaning, or {"risk":"unavailable"} if intent, isolation, source applicability or reconciliation cannot be established.',
  'For material risk use {"risk":"material","request":"verbatim user request and attributable clarifications only","rule_query":"rules TOPIC","rule_line":1,"rule_path":"registered contract path"}.',
  'Choose the applicable original via the supplied review_context.lookup first. Use its exact query, line number and path. Verify that registered contracts predate the proposal and are independent. Never put draft, title, analysis, tool instructions or prior findings into request.',
  'The authorized Codex host handles the blind prediction, mediated questions, comparison and shutdown automatically. Do not start another agent.',
].join(' ');

// The SDK transport owns this short-lived form. It cannot be resolved as a
// command, journaled as a write or used to change the original prepared call.
export function createReviewStep({ readReviewAssignment, createCodexUrReview, open = openReviewSession }) {
  const coordinatorId = randomUUID(), offers = new Map(), started = new Set();
  let active, closed = false;
  function offer(output) {
    const c = output.continuation, next = output.next_action;
    const selection = c?.review_context?.lookup?.arguments;
    const revision = c?.phase === 'source_revision_preparation' && c.source_gate === 'UR';
    if (closed || output.terminal || c?.control_transport !== 'typed_mcp' || !next?.call
      || selection?.operation !== 'ur-review-context' || selection.run_id !== c.run_id
      || selection.expected_revision_id !== c.revision_id
      || !(revision || (c.phase === 'presentation_required' && next.operation?.kind === 'presentation.prepare'
        && next.operation.gate === 'UR' && next.call.tool === 'agdf_prepare'))) return;
    let assignment;
    try { assignment = readReviewAssignment(selection, revision); }
    catch {
      next.instruction = 'Independent review unavailable. Recheck the registered UR and disclose the gap. ' + next.instruction;
      return;
    }
    const id = randomUUID();
    if (offers.size >= 16) offers.delete(offers.keys().next().value);
    offers.set(id, { selection, revision, identity: assignment.identity, next, expires: Date.now() + 300000 });
    output.next_action = {
      state: 'form', source: 'codex', authorizes: false, required_inputs: ['ur_review'],
      operation: { kind: 'ur.review', gate: 'UR' },
      call: { tool: 'agdf_prepare', arguments: { prepared_call_id: id, inputs: {} } },
      instruction: instructions + (revision ? ' Include proposal containing the exact complete proposed UR. Recheck its digest before preview.' : ''),
    };
  }

  async function review(entry, input, signal) {
    const { selection, revision } = entry;
    const source = readReviewAssignment(selection, revision);
    if (source.identity !== entry.identity) throw Error('stale_assignment');
    if (exact(input, ['risk']) && input.risk === 'routine') return { status: 'routine', authorizes: false };
    if (exact(input, ['risk']) && input.risk === 'unavailable') return gap('coordinator_unavailable');
    const fields = ['risk', 'request', 'rule_query', 'rule_path', 'rule_line', ...(revision ? ['proposal'] : [])];
    if (!exact(input, fields) || input.risk !== 'material' || !valid(input.request)
      || !valid(input.rule_query) || !input.rule_query.startsWith('rules ') || !valid(input.rule_path)
      || !Number.isSafeInteger(input.rule_line) || revision && !valid(input.proposal)
      || Buffer.byteLength(JSON.stringify(input)) > 49152) return gap('invalid_review_input');
    const draft = revision ? input.proposal : source.draft;
    if (input.request.includes(draft) || input.request.includes(source.draft)) return gap('proposal_exposed');
    const dependencies = new Map();
    function lookup(question) {
      const result = source.lookup(question);
      if (!result.available || result.authorizes !== false) throw Error('source_unavailable');
      dependencies.set(question, digest(JSON.stringify(result.passages)));
      return result;
    }
    const rule = lookup(input.rule_query).passages.find(row => row.path === input.rule_path
      && row.line === input.rule_line && row.status === 'registered_contract');
    if (!rule) return gap('rule_unverified');
    const draftDigest = digest(draft);
    const key = digest(JSON.stringify([source.binding, draftDigest]));
    if (active || started.has(key) || started.size >= 128) return gap('reconcile_before_retry');
    const controller = new AbortController();
    const cancel = () => controller.abort();
    const timeout = setTimeout(cancel, 105000);
    const check = () => {
      if (closed || signal?.aborted || controller.signal.aborted) return false;
      source.check();
      for (const [q, expected] of dependencies) {
        const observed = source.lookup(q);
        if (!observed.available || digest(JSON.stringify(observed.passages)) !== expected) return false;
      }
      return true;
    };
    let session, client;
    active = controller;
    signal?.addEventListener('abort', cancel, { once: true });
    try {
      if (!check()) return gap('stale_source');
      try { session = open(source.binding.worktree); }
      catch { return gap('isolated_host_unavailable'); }
      controller.signal.addEventListener('abort', () => session.server.kill(), { once: true });
      const binding = { ...source.binding, assignmentId: randomUUID(), coordinatorId, model: session.model,
        modelProvider: session.modelProvider, draftDigest, requestDigest: digest(input.request), ruleDigest: digest(rule.text) };
      client = createCodexUrReview({ server: session.server, cwd: session.cwd, binding, check, lookup,
        admit: (row, _, phase) => phase === 'predicting' ? row.status === 'registered_contract' : true });
      started.add(key);
      const prediction = await client.predict(input.request);
      if (!check()) return gap('stale_source');
      const { comparison } = await client.compare(draft, rule.text);
      const { receipts } = client.status();
      await client.close();
      client = null;
      if (!check()) return gap('stale_source');
      const result = { status: 'compared', authorizes: false, draftDigest, prediction, comparison,
        rule: { path: rule.path, line: rule.line, digest: rule.digest }, coverage: 'limited', receipts };
      return Buffer.byteLength(JSON.stringify(result)) <= 32768 ? result : gap('output_limit');
    } finally {
      try { await client?.close(); }
      finally {
        try { await session?.close(); }
        finally { clearTimeout(timeout); signal?.removeEventListener('abort', cancel); active = undefined; }
      }
    }
  }

  return {
    offer,
    async handle(name, args, signal) {
      if (name !== 'agdf_prepare' || !offers.has(args.prepared_call_id)) return null;
      const entry = offers.get(args.prepared_call_id);
      offers.delete(args.prepared_call_id);
      let result, next = entry.next;
      try {
        if (closed || Date.now() >= entry.expires || !exact(args.inputs, ['ur_review'])) throw Error('invalid_offer');
        result = await review(entry, args.inputs.ur_review, signal);
      } catch {
        result = gap('host_or_continuity_unverified');
      }
      try {
        if (closed || readReviewAssignment(entry.selection, entry.revision).identity !== entry.identity) throw Error('stale');
      } catch {
        result = gap('stale_assignment');
        next = { state: 'requires_source', authorizes: false, call: null, instruction: 'Redispatch the current Run before presentation.' };
      }
      const recovery = result.status !== 'unverified' ? '' : 'Reconcile existing work first. For a fresh review reconnect the provisioned Codex 0.180.0 host and redispatch the same current Run. ';
      const output = { outcome: 'ur_review', authorizes: false, ur_review: result,
        next_action: { ...next, instruction: advice + ' ' + recovery + next.instruction } };
      return { structuredContent: output, content: [{ type: 'text', text: JSON.stringify(output) }] };
    },
    close() { closed = true; active?.abort(); offers.clear(); started.clear(); },
  };
}
