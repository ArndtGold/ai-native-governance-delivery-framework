import { runCommandRequestDigest } from './run-command-contract.js';
import { resolveControlCommandTarget } from './approval-command-contract.js';
import { readRun } from './run-state-edits.js';
import { runSealState } from './run-seal.js';
import { currentInputResolution } from './input-resolution.js';
import { assertInputConfigurationCurrent } from '../resources/configuration.js';
import { preparedCommandCall } from './prepared-control-calls.js';
import { decisionMaterial } from './presentation-decision.js';
import { prepareRunContentState } from '../control-evaluation/run-state.js';
import { validateRunPresentation, revisionChatDelivery, readDocumentSnapshot } from './run-presentation.js';
import { renderDocumentPage } from './presentation-markdown.js';
import { interactionLocales } from '../resources/context.js';
import { localePack, resolvePresentationLocale } from '../interaction-presentation.js';

export const presentationDeliveryKey = input => [input.target_id, input.run_id, input.expected_revision_id,
  input.command?.payload?.presentation_id ?? input.presentation_id ?? input.operation_id].join(':');

const CANDIDATE_PAGE_BYTES = 8192;

// A chat page ends after a complete line, so no Markdown line is split across
// two messages. Only a line longer than a page is cut, on a UTF-8 boundary.
export function candidatePageEnd(bytes, start) {
  if (bytes.length - start <= CANDIDATE_PAGE_BYTES) return bytes.length;
  const newline = bytes.lastIndexOf(0x0a, start + CANDIDATE_PAGE_BYTES - 1);
  if (newline >= start) return newline + 1;
  let end = start + CANDIDATE_PAGE_BYTES;
  while (end > start && (bytes[end] & 0xc0) === 0x80) end--;
  return end;
}

// Two consecutive pages always hold more than a page minus one partial UTF-8
// character, which bounds the number of pages of a document.
export function candidatePageCount(total) {
  return 2 * Math.ceil(total / (CANDIDATE_PAGE_BYTES - 3)) + 1;
}

// Only the exact formula approves a version, so the question names it.
function candidateClosing(gate, language) {
  const pack = localePack(interactionLocales, resolvePresentationLocale(interactionLocales, language));
  return (language.startsWith('de') ? 'Diese Fassung freigeben oder weiter bearbeiten?' : 'Approve this version or continue editing?')
    + '\n\n' + pack.decisionCard.chatApprovalHint.replace('{gate}', gate);
}

// Connection-local delivery bookkeeping, shared by every MCP host. A private UI
// view may offer a live confirmation/retirement hook; it never grants a gate.
export function createPresentationDelivery({ now = Date.now } = {}) {
  const rows = new Map(), pendingRuns = new Set(); let closed = false;
  const sameRun = (a, b) => a.target_id === b.target_id && a.run_id === b.run_id;
  function expire() {
    for (const [key, row] of rows) if (!row.pending && now() - row.created >= 30 * 60_000) {
      void row.view?.retire().catch(() => {}); rows.delete(key);
    }
  }
  const failure = reason => ({ schema_version: '1', outcome: 'rejected', reason, authorizes: false });
  return Object.freeze({
    remember(input, result) {
      expire();
      if (closed || !['accepted', 'already_applied'].includes(result.outcome)
        || !(result.family_result?.text || result.family_result?.chat_pages_ready)) return;
      const prepared = result.family_result, key = presentationDeliveryKey({ ...input, operation_id: prepared.presentation_id });
      if (rows.has(key)) return;
      if (rows.size >= 64 || [...rows.values()].reduce((n, d) => n + d.result.family_result.document_bytes + d.resolutionBytes, 0)
        + prepared.document_bytes > 8 * 1024 ** 2) return;
      rows.set(key, { input, result, created: now(), selected: null, view: null, pending: false, resolutions: new Map(), resolutionBytes: 0 });
    },
    prepared(input) { return rows.get(presentationDeliveryKey(input)) ?? null; },
    originalInput(input) {
      expire();
      const resolution = rows.get(presentationDeliveryKey(input))?.resolutions.get(input.operation_id);
      return resolution ? { known: true, resolution } : null;
    },
    async deliver(input, host = {}) {
      const payload = input.command.payload, row = rows.get(presentationDeliveryKey(input));
      const runKey = `${input.target_id}:${input.run_id}`;
      const base = { ...(row?.result ?? {}), family_result: {}, receipt: null, effect: null, historical_effect: false, recovery: null,
        schema_version: '1', outcome: 'accepted', reason: null, operation_id: input.operation_id, request_digest: runCommandRequestDigest(input),
        binding: { target_id: input.target_id, run_id: input.run_id, expected_revision_id: input.expected_revision_id, kind: 'presentation.deliver' }, authorizes: false };
      if (closed || !row || now() - row.created >= 30 * 60_000) return { ...base, ...failure('delivery_state_unavailable') };
      if (row.pending || pendingRuns.has(runKey)) return { ...base, ...failure('busy') };
      const selected = row.selected;
      if (selected?.operation_id === input.operation_id && selected.digest !== base.request_digest) return { ...base, ...failure('operation_payload_conflict') };
      const emit = (mode, text, historical = false) => ({ ...base, historical_effect: historical, next_calls: [],
        ...(!historical ? { approval_call: preparedCommandCall('agdf_approve', 'approval.record', input,
          { gate: payload.gate, presentationId: payload.presentation_id }) } : {}), presentation_delivery: {
        delivery_id: selected?.operation_id ?? input.operation_id, mode, text, historical_delivery: historical,
        ...(row.material && { gate: payload.gate, material_version: row.material }),
        ...(row.result.family_result.document_version && { document_version: row.result.family_result.document_version }),
        presentation_id: payload.presentation_id, revision_id: input.expected_revision_id, document_digest: row.result.family_result.document_digest,
        cleanup_state: row.cleanup ?? 'not_required',
        instruction: historical ? 'Already delivered. Do not repeat the summary or decision question.' : 'Forward this exact text once; append no second summary or decision request.', authorizes: false } });
      if (payload.page_start !== undefined && !row.result.family_result.candidate_revision) return { ...base, ...failure('presentation_page_invalid') };
      // A revised version is delivered in pages. A lost answer is repeated with its
      // stored page, also for the last one, which carries effects and question.
      const repeated = row.pages?.get(payload.page_start ?? 0)?.operation_id === input.operation_id;
      if (selected && !repeated && !(payload.route === 'fallback' && selected.mode === 'ui_primary')) return emit(selected.mode, '', true);
      const resolution = currentInputResolution();
      if (resolution && !row.resolutions.has(input.operation_id)) {
        const bytes = Buffer.byteLength(JSON.stringify(resolution));
        const capacity = row.result.family_result.candidate_revision ? candidatePageCount(row.result.family_result.document_bytes) + 2 : 4;
        if (row.resolutions.size >= capacity || [...rows.values()].reduce((n, d) => n + d.result.family_result.document_bytes + d.resolutionBytes, bytes) > 8 * 1024 ** 2)
          return { ...base, ...failure('resource_limit') };
        row.resolutions.set(input.operation_id, resolution);
        row.resolutionBytes += bytes;
      }
      row.pending = true; pendingRuns.add(runKey);
      try {
        const root = resolveControlCommandTarget(input.primary_target).root;
        if (resolveControlCommandTarget(root).target_id !== input.target_id || row.input.command.payload.gate !== payload.gate) return { ...base, ...failure('presentation_binding_changed') };
        assertInputConfigurationCurrent(root);
        const run = readRun(root, input.run_id);
        if (run.rejection || run.meta.revision_id !== input.expected_revision_id || runSealState(root, run.content).status !== 'valid') {
          await row.view?.retire().catch(() => {}); return { ...base, ...failure('presentation_binding_changed') };
        }
        if (row.result.family_result.candidate_revision) {
          const record = row.result.family_result;
          const valid = validateRunPresentation(root, { runId: input.run_id, revisionId: input.expected_revision_id,
            gate: payload.gate, presentationId: payload.presentation_id }, {});
          if (valid.reason) return { ...base, ...failure(valid.reason) };
          const start = payload.page_start ?? 0;
          const prior = row.pages?.get(start);
          if (prior) return prior.operation_id === input.operation_id && prior.request_digest === base.request_digest
            ? prior : { ...base, ...failure('presentation_page_already_delivered') };
          if (start !== (row.offset ?? 0)) return { ...base, ...failure('presentation_page_out_of_order') };
          const bytes = readDocumentSnapshot(root, record);
          const end = candidatePageEnd(bytes, start);
          const complete = end === bytes.length;
          const result = emit('full_markdown', renderDocumentPage(bytes, start, end)
            + (complete ? '\n\n' + candidateClosing(payload.gate, record.presentation_language) : ''));
          Object.assign(result.presentation_delivery, { page_start: start, page_end: end, complete, gate: payload.gate });
          if (complete) {
            if (!revisionChatDelivery(root, record, { publish: true })) return { ...base, ...failure('presentation_delivery_unconfirmed') };
            row.selected = { mode: 'full_markdown', operation_id: input.operation_id, digest: base.request_digest };
          } else {
            delete result.approval_call;
            result.next_calls = [preparedCommandCall('agdf_prepare', 'presentation.deliver', input,
              { gate: payload.gate, presentationId: payload.presentation_id, pageStart: end }).call];
          }
          row.offset = end;
          (row.pages ??= new Map()).set(start, result);
          return result;
        }
        const priorViews = [...rows.values()].filter(peer => peer !== row && sameRun(peer.input, input) && peer.view);
        const retired = await Promise.all(priorViews.map(peer => peer.view.retire().then(() => 'confirmed', () => 'unconfirmed')));
        if (retired.length) row.cleanup = retired.includes('unconfirmed') ? 'unconfirmed' : 'confirmed';
        const displayed = !selected && payload.route === 'automatic' && row.view?.confirm(host) === true;
        // The session owner revokes primary/actions synchronously, before its
        // asynchronous read-worker cleanup. Failed cleanup retains capacity but
        // cannot retain decision authority or prevent a safe Markdown fallback.
        if (displayed) row.view.select();
        else if (row.view) {
          const cleanup = await row.view.retire().then(() => 'confirmed', () => 'unconfirmed');
          row.cleanup = row.cleanup === 'unconfirmed' ? row.cleanup : cleanup;
        }
        const mode = displayed ? 'ui_primary' : 'full_markdown';
        if (['UR', 'PRD', 'SD', 'TP'].includes(payload.gate)) {
          const material = decisionMaterial(root, prepareRunContentState(root, run.content, run.path), payload.gate);
          if (material.available) row.material = material.material_version;
        }
        row.selected = { mode, operation_id: input.operation_id, digest: base.request_digest };
        return emit(mode, displayed ? row.result.family_result.companion_text : row.result.family_result.text);
      } finally { row.pending = false; pendingRuns.delete(runKey); }
    },
    close() { closed = true; for (const row of rows.values()) void row.view?.retire().catch(() => {}); rows.clear(); },
  });
}
