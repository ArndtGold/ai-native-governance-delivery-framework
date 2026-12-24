# Brownfield Analysis: Fix regressions from PR #96 in lock reclaim, archive recovery and Git repository detection

Gate: Brownfield Analysis
Type: Brownfield Analysis
Mode: `pre_implementation`
Status: `done`

## Run

- run_id: run-50ea0f4f-4d5e-42e6-b99d-c1de367db8ac
- related_tp: .agdf/control/runs/run-50ea0f4f-4d5e-42e6-b99d-c1de367db8ac/documents/TP.md
- reviewer: Claude (agent)
- reviewed_at: 2026-12-22
- base: main at 20e29bb4 (contains PR #96 merge 10baa5b5)
- occasion: renewed for SD version 3 and TP version 2. The working tree already contains the implementation of T-001 to T-006 from the first pass of this Run (nine changed files, uncommitted). This analysis compares the approved plan with the base and with that working tree.

## Owners And Affected Interfaces

| Owner | Interface touched | Callers checked | Change type |
|---|---|---|---|
| `packages/core/lib/repository-context-reader.js` | `repositoryMarker` and `validHead` (private); result shape of `resolveRepositoryContextByMarker` unchanged | `packages/cli/lib/repository-context.js`, task target resolution | Behavior: accept the reftable stub with `reftable/` evidence |
| `packages/core/lib/owned-file-lock.js` | `atomicWrite` and `withOwnedFileLock` gain an optional `identity`; private `readLock`, `reclaimAbandonedLock`, `retireInspector`, `retireOrphanGuard`, `publishOwnedLock` | 41 lock calls and 39 `atomicWrite` calls in library, CLI script, plugin and MCP sources; none passes an `identity` option, so defaults keep behavior | Behavior and optional option |
| `packages/core/lib/control-state/run-archive-ownership.js` | `stageArchiveFiles(dir, journal, ownerCheckpoint)` gains an optional argument; `reconcileArchive(dirs, journal, expected)` signature unchanged | Only `run-step-transaction.js` (lines 154, 162 and 238) | Behavior: bounded in-flight recognition with content check |
| `packages/core/lib/control-state/run-step-transaction.js` | `publishArchive` passes the owner checkpoint | Internal | Wiring only |
| `packages/core/test/fixtures/transaction-checkpoints.js` | New export `archiveInFlightStages`; existing exports unchanged | Five importing tests | Additive |
| `plugins/agdf/meta/copilot-payload-baseline.json` | `max_bytes`, `rationale` | `packages/cli/scripts/payload-budget-test.js` | Derived |

## Effect Of The Revised SDD-002 On Consumers

| Consumer | Reads | Effect of retiring a dead guard of any generation |
|---|---|---|
| `approval-command.js`, `run-state-edits.js` | `lock_owner_status === 'unknown'` selects recovery instead of retry | The case now succeeds or is a retryable busy lock; `unknown` stays for unreadable and foreign records |
| `mcp-lifecycle/package.js`, `mcp-lifecycle/plugin-runtime.js`, `mcp-lifecycle/prepared-call-journal.js` | Retry or continue only for `lock_owner_status === 'live'` | Unchanged for a live main lock; a busy reclaim without owner status is treated as not confirmed, the same as the `unknown` status on the base |
| `packages/mcp-server/src/worker.js` through `releaseAbandonedGuard` and `releaseAbandonedOwnedLock` | Outcome strings | Outcome strings and their meaning are unchanged |

## Reusable Components

- `retireInspector` already proves the dead owner, claims the record and rechecks identity and bytes; the revised SDD-002 needs no second retirement path.
- `atomicWrite` checkpoint callback and the child-process `lockChild` helper in `run-lock-test.js` create the dead guard of an earlier generation without timing assumptions.
- The `source_revision.recover` loop in `run-command-revision-test.js` for archive interruption and recovery.

## Regression Risks

- A guard of an earlier generation must never permit removal of the current main lock. The reclaim loop therefore has to win its own guard for the current victim after the retirement; it does, because the loop starts again.
- The best-effort orphan check must not swallow interruptions raised by the caller checkpoint.
- New checkpoint names must not appear without a witness, because `run-lock-test.js` asserts the exact order of a plain `atomicWrite`.
- `reconcileArchive` commit mode must stay strict; the relaxation covers rollback plus the operation-specific index temporary file.
- `retireInspector` runs only when a `.reclaim` file exists, and the double read in `readLock` existed before. No additional file access is expected on the uncontended path; SCN-012 measures this instead of assuming it.

## Test Impact

- Existing files only: `run-lock-test.js`, `task-target-resolution-test.js`, `run-command-revision-test.js` and the shared checkpoint fixture; `scripts/ci-test-domains.mjs` unchanged.
- SCN-010 and SCN-011 map to the existing tests "reclaim contention over one dead guard ends in exactly one retirement" and "a dead guard for an earlier generation is retired beside a newer dead lock".
- SCN-012 temporarily restores the base library files. The change must be secured outside the working tree first and compared byte for byte afterwards.

## Minimal Safe Implementation Path

1. Keep the implementation; the code already matches SD version 3 and needs no further source change.
2. Measure SCN-012 with alternating builds and restore the change.
3. Rerun the TP suites on the restored change, then record CD+Tests and the reviews.

## Decision

- decision: pass

All owners, callers and test seams named in SD version 3 and TP version 2 exist. No additional owner or interface needs approval.
