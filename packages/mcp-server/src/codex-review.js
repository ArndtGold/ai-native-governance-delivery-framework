import { randomUUID } from 'node:crypto';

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
export function createReviewStep(createHost) {
  const host = createHost(), offers = new Map();
  let closed = false;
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
    try { assignment = host.bind(selection, revision); }
    catch {
      next.instruction = 'Independent review unavailable. Recheck the registered UR and disclose the gap. ' + next.instruction;
      return;
    }
    const id = randomUUID();
    if (offers.size >= 16) offers.delete(offers.keys().next().value);
    offers.set(id, { assignment, next, expires: Date.now() + 300000 });
    output.next_action = {
      state: 'form', source: 'codex', authorizes: false, required_inputs: ['ur_review'],
      operation: { kind: 'ur.review', gate: 'UR' },
      call: { tool: 'agdf_prepare', arguments: { prepared_call_id: id, inputs: {} } },
      instruction: instructions + (revision ? ' Include proposal containing the exact complete proposed UR. Recheck its digest before preview.' : ''),
    };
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
        result = await entry.assignment.run(args.inputs.ur_review, signal);
      } catch {
        result = gap('host_or_continuity_unverified');
      }
      try {
        if (closed || !entry.assignment.current()) throw Error('stale');
      } catch {
        result = gap('stale_assignment');
        next = { state: 'requires_source', authorizes: false, call: null, instruction: 'Redispatch the current Run before presentation.' };
      }
      const recovery = result.status !== 'unverified' ? '' : 'Reconcile existing work first. For a fresh review reconnect the provisioned Codex 0.180.0 host and redispatch the same current Run. ';
      const output = { outcome: 'ur_review', authorizes: false, ur_review: result,
        next_action: { ...next, instruction: advice + ' ' + recovery + next.instruction } };
      return { structuredContent: output, content: [{ type: 'text', text: JSON.stringify(output) }] };
    },
    close() { closed = true; offers.clear(); host.close(); },
  };
}
