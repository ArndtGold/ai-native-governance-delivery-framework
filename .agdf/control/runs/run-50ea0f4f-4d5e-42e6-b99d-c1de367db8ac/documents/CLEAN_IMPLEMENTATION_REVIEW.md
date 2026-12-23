# Clean Implementation Review: Fix regressions from PR #96 in lock reclaim, archive recovery and Git repository detection

Gate: QA
Type: Clean Implementation Review
run_id: run-50ea0f4f-4d5e-42e6-b99d-c1de367db8ac
Reviewer: Claude (agent)
reviewed_at: 2026-12-22

## Decision

- decision: pass

## Clean Implementation Review

- primary_solution: Each regression is fixed in the module that owns the behavior. `repository-context-reader.js` validates the reftable stub against the admin directory. `owned-file-lock.js` classifies contention, retires abandoned guards through the existing `retireInspector` and cleans up its own staged files. `run-archive-ownership.js` recognizes the single in-flight entry of its own operation. `run-step-transaction.js` only passes one checkpoint.
- evidence: Read the complete library diff against 20e29bb4 again on 2026-12-22 and compared it with SDD-001 to SDD-006 and the renewed Brownfield Analysis. Exported names, record formats and file names are unchanged. The new parameters are optional and no production caller passes `identity`.
- fallbacks_retained: `readLock` retries at most three times when a file changes during reading and then reports a busy lock (SDD-002). The orphan guard check after acquisition is best-effort by design, and only errors of the caller checkpoint pass through (SDD-003). A missing `index.json` counts as an empty index only during rollback with `OWNER.json` in flight (SDD-004). Each fallback is bounded and has a test.
- workaround_or_shim_risk: Low. The `identity` option in `atomicWrite` and `withOwnedFileLock` exists only so that tests can inject an inode of 0; it is commented as such and approved in SDD-005. The best-effort check hides errors about unreadable guards after a successful acquisition; those guards stay on disk and are still reported when a later reclaim needs them.
- parallel_structure_risk: Low. There is no second lock, retirement or recovery path. The in-flight branch in `reconcileArchive` has its own content check because an unrecorded entry has no recorded identity to compare; it feeds the same removal lists as recorded entries. The index size bound is written out twice in the same function.
- brownfield_fit: The change reuses the existing checkpoint callbacks, child-process helpers and test files. No new test file and no new CI stage was added. The payload baseline has the exact measured size and names the reason.
- missing_evidence: none for the structural assessment. Real file systems that report inode 0 and physical power loss are not reproduced; the SD names both as known gaps.
- required_next_step: Decide QA on the renewed CD+Tests, Code Review, TP Review and this review.
