# Code Review: Fix regressions from PR #96 in lock reclaim, archive recovery and Git repository detection

Gate: CR
Type: Code Review
run_id: run-50ea0f4f-4d5e-42e6-b99d-c1de367db8ac
Reviewer: Claude (agent) plus an independent second reviewer (separate read-only agent instance, briefed with the goals and constraints but not with the author's reasoning)
reviewed_at: 2026-12-22

## Scope

Uncommitted working-tree diff against main 20e29bb4:

- `packages/core/lib/repository-context-reader.js` (SDD-001)
- `packages/core/lib/owned-file-lock.js` (SDD-002, SDD-003, SDD-005, witness checkpoints for SDD-004)
- `packages/core/lib/control-state/run-archive-ownership.js`, `packages/core/lib/control-state/run-step-transaction.js` (SDD-004)
- `packages/core/test/fixtures/transaction-checkpoints.js`, `packages/core/test/run-lock-test.js`, `packages/core/test/run-command-revision-test.js`, `packages/core/test/task-target-resolution-test.js`
- `plugins/agdf/meta/copilot-payload-baseline.json` (SDD-006)

## Occasion

This review is renewed for SD version 3 and TP version 2. The source and test files are unchanged since the first Code Review of this Run, so the findings of the independent reviewer still apply to the same code. The author checked the complete diff again against the revised SDD-002 and SDD-004 and found no further defect.

The first Code Review recorded CR-004 as an implementation gap. That was wrong: the code before the fix followed the SD approved at that time, and the fix contradicted it. CR-004 is a design gap. It is resolved by SD version 3, which the maintainer approved on 2026-12-22.

## Review Summary

The change implements SDD-001 to SDD-006 of SD version 3 without changing exported signatures, record formats or file names. The hard constraint holds: no path removes a live or foreign lock, guard or archive file without the proofs defined in the SD (same operation by name, single in-flight entry by staging order, shared inode, prefix of expected bytes; abandoned owner by process state). The independent review found one important defect and four minor gaps, all fixed and re-verified below.

## Normalized Findings

| finding_id | gap_type | routing_target | gap_status | evidence | required_next_step |
|---|---|---|---|---|---|
| CR-001 | implementation_gap | CD+Tests | resolved | Loser of a concurrent retirement of one dead `.reclaim` guard got `lock_owner_status: unknown` while the winner held the lock (independent reviewer reproduction). Fixed in `retireInspector`: a vanished record counts as retired by the other contender, a replaced one throws the retryable `lockError`. Test `reclaim contention over one dead guard ends in exactly one retirement` fails on the base implementation and passes now (`run-lock-test.js`, 10/10). | none |
| CR-002 | implementation_gap | CD+Tests | resolved | Operation-specific `index.json.tmp-*` was removed without content check. Now it must be size-bounded and prefix-consistent with an index of exactly this operation and archive digest. Negative test with foreign index temp content keeps recovery refused and removes nothing (`run-command-revision-test.js` pass). | none |
| CR-003 | implementation_gap | CD+Tests | resolved | A thrown error after the index rename removed the temporary file while the slot stayed recorded, a rollback dead end. `atomicWrite` now keeps the temp file paired with its witness once linked. In-process test with an error thrown at `archive_index_after_rename` rolls back and the retry is accepted (`run-command-revision-test.js` pass). | none |
| CR-004 | design_gap | SD | resolved | The first SDD-002 required a lock error for every guard that names another victim, so a dead guard naming an earlier generation beside a newer dead lock stayed busy forever. SD version 3 requires its retirement, and `reclaimAbandonedLock` retires any abandoned guard; only one main lock exists, so another victim is already gone. Test `a dead guard for an earlier generation is retired beside a newer dead lock` fails on base and passes now. | none |
| CR-005 | evidence_gap | evidence_obligation | resolved | Tests were weak for a guard vanishing during its read, for checkpoint propagation during orphan retirement and for the relaxed archive paths. Added: mid-read vanish via injected `fs.readFileSync` (fails on base), checkpoint propagation test, negative archive tests for a foreign `.proof` entry, non-prefix in-flight bytes, split temp/witness inode and foreign index temp. All pass. | none |

## Accepted Residual Risk

- Rollback before the first index record relies on the operation-specific stage path and the OWNER.json content prefix only. Exposure is bounded: `publishArchive` refuses a pre-existing stage directory, only OWNER.json can be in flight at that point and any final or foreign file still fails closed.

## Follow-up Candidates Outside This Run's Approved Scope

These dead ends existed before PR #96 changes and are not introduced or changed here:

- A stage directory without `.proof` after a crash between creating the stage directory and `.proof`.
- A commit-mode retirement interrupted between removing `.proof/index.json` and removing `.proof`.

## Verification Of The Review

- Conformance with the revised SDD-002: `reclaimAbandonedLock` throws the plain `lockError` only for a guard whose owner is not proven dead, calls `retireInspector` for every other current-format guard and then starts again, so it needs its own guard for the current victim before it removes the main lock. `retireInspector` returns without removal when the record is gone and throws the plain `lockError` when it was replaced.
- Conformance with the revised SDD-004: the index temporary file is removed only after the size bound and the prefix check for this operation and archive digest; `atomicWrite` keeps the temporary file once the witness is linked.
- Each regression test was executed against the base implementation by temporarily restoring the library files from main, then the change was restored (`git diff --stat` confirmed).
- Suites after the final change: see CD+Tests evidence; run-lock 10/10, run-command-revision pass, run-step-transaction 35/35, planned-urs 74/74.

## Decision

- decision: pass