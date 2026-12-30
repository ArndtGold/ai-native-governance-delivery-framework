import { createHash, randomUUID } from 'node:crypto';
import { openReviewSession } from './review-session.js';
import { createCodexUrReview, readReviewAssignment as readAssignment } from './review-assignment.js';

const digest = value => 'sha256:' + createHash('sha256').update(value).digest('hex');
const valid = value => typeof value === 'string' && value.trim() && value.isWellFormed();
const exact = (value, names) => value && typeof value === 'object' && !Array.isArray(value)
  && names.length === Object.keys(value).length && names.every(key => Object.hasOwn(value, key));
const gap = reason => ({ status: 'unverified', reason, authorizes: false });

// The plugin host owns the profile, process and assignment lifetime. The SDK
// receives only a single-use operation for a verified selection. It cannot
// supply a binary, environment, session, model or child process arguments.
export function createCodexReviewHost({ readReviewAssignment = readAssignment, open = openReviewSession } = {}) {
  const coordinatorId = randomUUID(), started = new Set();
  let active, closed = false;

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

  return Object.freeze({
    bind(selection, revision) {
      if (closed) throw Error('review_closed');
      const bound = Object.freeze({ ...selection });
      const { identity } = readReviewAssignment(bound, revision);
      let used = false;
      return Object.freeze({
        current: () => !closed && readReviewAssignment(bound, revision).identity === identity,
        run(input, signal) {
          if (used || closed) throw Error('review_closed');
          used = true;
          return review({ selection: bound, revision, identity }, input, signal);
        },
      });
    },
    close() { closed = true; active?.abort(); started.clear(); },
  });
}
