import { createHash } from 'node:crypto';
import { parseReviewSelector } from '#agdf-core/control-inspect/ur-review-query.js';
import { requireReview, reviewTransport } from './review-transport.js';

const digest = value => 'sha256:' + createHash('sha256').update(value, 'utf8').digest('hex');
const valid = value => typeof value === 'string' && value.trim().length > 0 && value.isWellFormed();
const fits = text => valid(text) && Buffer.byteLength(text) <= 256 * 1024;
const hash = value => typeof value === 'string' && /^sha256:[a-f0-9]{64}$/u.test(value);
const shape = (value, names) => value && typeof value === 'object' && !Array.isArray(value)
  && Object.keys(value).length === names.length && names.every(key => Object.hasOwn(value, key) && valid(value[key]));

// The coordinator supplies a dedicated, uninitialized stdio connection. It
// owns authorization, provenance, source applicability and reconciliation.
// Nothing in this adapter starts a model on import, grants access or decides a gate.
export function createCodexUrReview({ server, cwd, binding, check, lookup, admit, timeoutMs }) {
  const identity = Object.freeze({ ...binding });
  requireReview(['assignmentId', 'coordinatorId', 'targetId', 'worktree', 'runId', 'revisionId',
    'model', 'modelProvider'].every(k => valid(identity[k])) && hash(identity.requestDigest)
    && hash(identity.ruleDigest) && hash(identity.draftDigest) && [check, lookup, admit].every(f => typeof f === 'function'), 'invalid_binding');
  const transport = reviewTransport(server, { ...identity, cwd, timeoutMs });
  const receipts = [];
  let phase = 'new', threadId, busy = false, closing, decision = identity;

  function guard() {
    requireReview(!closing && !transport.failed && check(decision, threadId, phase) === true, 'review_unverified');
  }

  async function evidence(question, blind) {
    const selector = parseReviewSelector(question);
    requireReview(selector && !selector.proof && (blind ? selector.mode === 'rules' : selector.mode !== 'rules'),
      'invalid_question');
    const report = await lookup(question, decision);
    const passages = [];
    if (report?.available === true && report.authorizes === false && Array.isArray(report.passages)) {
      for (const row of report.passages) {
        if (!fits(row?.text) || !hash(row.digest) || !valid(row.path) || !valid(row.status)
          || !Number.isSafeInteger(row.line) || row.line < 1 || (blind && row.status !== 'registered_contract')) continue;
        const { path, line, text, digest, status } = row;
        const source = Object.freeze({ path, line, text, digest, status });
        if (await admit(source, decision, phase) === true) passages.push(blind ? text : source);
      }
    }
    // Never pass a raw packet, rank, cursor or reason for an exclusion.
    return { passages, coverage: 'limited' };
  }

  async function exchange(blind, first) {
    requireReview(!busy && !closing, 'review_busy');
    busy = true;
    phase = blind ? 'predicting' : 'comparing';
    try {
      guard();
      if (blind) threadId = await transport.start();
      let payload = first;
      for (let step = 0; step < 16; step++) {
        const input = JSON.stringify(payload);
        requireReview(fits(input), 'input_limit');
        const result = await transport.turn(input, guard);
        guard();
        requireReview(fits(result.text), 'invalid_return');
        const reply = JSON.parse(result.text);
        receipts.push(Object.freeze({ phase, threadId, turnId: result.turnId, callId: result.callId,
          input: digest(input), output: digest(result.text), assignmentId: decision.assignmentId,
          revisionId: decision.revisionId, draftDigest: decision.draftDigest }));
        if (shape(reply, ['question'])) {
          payload = await evidence(reply.question, blind);
          continue;
        }
        requireReview(shape(reply, blind ? ['outcome', 'constraints', 'failure'] : ['comparison']), 'incomplete_return');
        phase = blind ? 'predicted' : 'compared';
        return Object.freeze(reply);
      }
      throw new Error('question_limit');
    } catch {
      phase = 'unconfirmed';
      // Do not leak transport errors, prompts or raw tool responses to logs.
      throw new Error('review_unconfirmed');
    } finally { busy = false; }
  }

  return Object.freeze({
    predict(request) {
      requireReview(phase === 'new' && fits(request) && digest(request) === identity.requestDigest, 'unexpected_request');
      return exchange(true, { request });
    },
    compare(draft, rule, correction) {
      requireReview(!busy && !closing && fits(draft) && fits(rule) && digest(rule) === identity.ruleDigest, 'invalid_comparison');
      if (correction !== undefined) {
        // Draft-only edits need explicit applicability from the host, including
        // unchanged intent and initial source versions. A new task cannot resume.
        requireReview(phase === 'compared' && shape(correction, ['revisionId', 'draftDigest'])
          && correction.draftDigest !== decision.draftDigest && digest(draft) === correction.draftDigest,
          'invalid_correction');
        decision = Object.freeze({ ...identity, revisionId: correction.revisionId, draftDigest: correction.draftDigest });
      } else requireReview(phase === 'predicted' && digest(draft) === decision.draftDigest, 'unexpected_draft');
      return exchange(false, { draft, effectiveRule: rule });
    },
    status() {
      const state = !closing && transport.failed ? 'unconfirmed' : phase;
      return { state, threadId, receipts: receipts.slice(), authorizes: false };
    },
    close() {
      if (!closing) {
        requireReview(!busy, 'review_busy');
        const unresolved = phase === 'unconfirmed' || transport.failed;
        phase = 'retiring';
        closing = transport.close().then(() => { phase = unresolved ? 'unconfirmed' : 'closed'; }, () => {
          phase = 'unconfirmed';
          throw new Error('retirement_unconfirmed');
        });
      }
      return closing;
    },
  });
}
