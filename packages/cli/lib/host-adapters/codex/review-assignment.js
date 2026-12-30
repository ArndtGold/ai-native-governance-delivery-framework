import { join } from 'node:path';
import { captureControlScope } from '#agdf-core/control-read/snapshot.js';
import { readSelectedRun, runDocumentPath } from '#agdf-core/control-state/run-state-reader.js';
import { parseControlState } from '#agdf-core/control-state/run-state-parser.js';
import { resolveControlCommandTarget } from '#agdf-core/control-state/approval-command-contract.js';
import { inspectUrReviewContext } from '#agdf-core/control-inspect/ur-review-context.js';
import { readRuntimeContract } from '#agdf-core/resources/contracts.js';
import { requireReview } from './review-transport.js';
export { createCodexUrReview } from './ur-review.js';

// Only called with the bound selection from a verified dispatch. Keep the
// candidate and its revalidation capability on the coordinator side.
export function readReviewAssignment(selection, revision) {
  const { primary_target, run_id, expected_revision_id } = selection;
  const { root, target_id } = resolveControlCommandTarget(primary_target);
  const { data, view } = captureControlScope(root, captured => {
    const run = readSelectedRun(root, run_id);
    requireReview(run.valid && run.meta.lifecycle === 'active' && run.meta.revision_id === expected_revision_id, 'stale_run');
    const state = parseControlState(run.content);
    const ur = state.artefacts.get('UR');
    requireReview(!state.artefact_row_duplicates.length && ur?.status === (revision ? 'approved' : 'draft')
      && ur.path === runDocumentPath(run_id, 'UR.md'), 'unbound_ur');
    const file = join(root, ur.path);
    requireReview(captured.lstatSync(file, { bigint: true }).nlink === 1n, 'unsafe_ur');
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(captured.readFileSync(file));
  });
  return Object.freeze({
    draft: data, identity: view.digest,
    binding: { targetId: target_id, worktree: root, runId: run_id, revisionId: expected_revision_id },
    check() { view.revalidate(); },
    lookup(review) {
      return inspectUrReviewContext(root, { run_id, expected_revision_id, review }, { readContract: readRuntimeContract });
    },
  });
}
