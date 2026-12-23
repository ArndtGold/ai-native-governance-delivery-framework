# CD+Tests: Fix regressions from PR #96 in lock reclaim, archive recovery and Git repository detection

Gate: CD+Tests
Run: run-50ea0f4f-4d5e-42e6-b99d-c1de367db8ac
Base: main 20e29bb4, uncommitted working tree
Environment: Windows 11, Node 22.22.3, Git 2.53.0.windows.1; supplement on Ubuntu (WSL 2), Node 22.23.5, Git 2.43.0

Renewed on 2026-12-22 for SD version 3 and TP version 2. Source and test files are unchanged since the first CD+Tests record of this Run; all results below were produced again on this exact working tree (`git diff HEAD` SHA-256 0b155e752b2e388f6f6e96e28b0b019abc977088ef46bfd62e991b84d9520594 before and after).

## Changed Files

| task_id | File | Change |
|---|---|---|
| T-001 | `packages/core/lib/repository-context-reader.js` | `validHead` accepts `ref: refs/heads/.invalid` only when the admin directory contains `reftable/` (SDD-001) |
| T-002 | `packages/core/lib/owned-file-lock.js` | `readLock` treats vanishing files as absent and retries changing files; live reclaim contention throws plain `lockError`; a record retired by another contender counts as done; an abandoned guard for an earlier generation is retired (SDD-002) |
| T-003 | `packages/core/lib/owned-file-lock.js` | `retireOrphanGuard`: best-effort inspection after acquisition, caller checkpoint interruptions propagate (SDD-003) |
| T-004 | `packages/core/lib/owned-file-lock.js`, `packages/core/lib/control-state/run-archive-ownership.js`, `packages/core/lib/control-state/run-step-transaction.js`, `packages/core/test/fixtures/transaction-checkpoints.js` | `witness_pending` and `witness_linked` checkpoints; temp file stays paired with its witness once linked; operation-specific index temporary path with `index_*` checkpoints; rollback recognizes the single in-flight entry and a prefix-consistent index temp (SDD-004) |
| T-005 | `packages/core/lib/owned-file-lock.js` | Optional `identity` function for `atomicWrite` and `withOwnedFileLock`; exclusive staged files removed when identity is unavailable (SDD-005) |
| T-006 | `plugins/agdf/meta/copilot-payload-baseline.json` | `max_bytes` 5004749 to 5012046 (+7297 bytes, 467 files) with rationale naming this Run (SDD-006) |

Tests added only to existing files: `task-target-resolution-test.js`, `run-lock-test.js`, `run-command-revision-test.js`.

## Scenario Results

| scenario_id | Command | Result |
|---|---|---|
| SCN-001, SCN-002 | `npm --prefix packages/cli run test:task-target-resolution` | pass; real reftable repository and linked worktree created with Git 2.53 on Windows (not skipped); stub without `reftable/` and other dot-prefixed refs rejected. On Linux the reftable case is visibly skipped because Git 2.43 lacks reftable. |
| SCN-003 | `npm --prefix packages/cli run test:run-lock` | pass (10/10); live reclaimer case yields `AGDF_RUN_WRITE_LOCKED` without owner status and `withOwnedFileLockWait` succeeds afterwards |
| SCN-004 | same | pass; empty and foreign-host `.reclaim` left byte-identical, guard vanishing during its read (injected) tolerated |
| SCN-005 | same | pass; existing legacy-guard and dead-inspector assertions unchanged; a checkpoint error during orphan retirement reaches the caller, releases the lock and leaves the guard |
| SCN-010 | same | pass; the loser of a concurrent retirement gets `AGDF_RUN_WRITE_LOCKED` without `unknown`, the guard is gone and the later wait succeeds |
| SCN-011 | same | pass; a dead guard of an earlier generation beside a newer dead lock is retired, the work runs once, neither lock nor guard remains |
| SCN-006 | `node --test packages/core/test/run-command-revision-test.js` | pass; all seven in-flight stages recovered and re-applied, plus a thrown failure at `archive_index_after_rename` rolled back in process |
| SCN-007 | same | pass; foreign file, foreign `.proof` entry, non-prefix bytes, split inode and foreign index temp all keep recovery refused and remove nothing |
| SCN-008 | `npm --prefix packages/cli run test:run-lock` | pass; inode-0 injection gives `AGDF_FILE_IDENTITY_UNAVAILABLE` with `lock_phase: acquire`, no `.pending` or `.tmp-` file left |
| SCN-009 | sequential run of all suites on the built change, no parallel MCP load | pass on Windows: run-lock (10/10), task-target-resolution, run-step-transaction (35/35), planned-urs, claude-companion, control-state, run-recovery, late-source-revision, early-ur-revision plus expanded-source-revision, `payload-budget-test.js`, `test:host-compatibility` (no drift) and the complete MCP server suite `npm --prefix packages/mcp-server test` including `test:performance` (cold p95 2447 ms, limit 2500 ms; warm p95 758 ms, limit 1000 ms). `test:run-command-flow` exits 1 on Windows: 78 of 81 pass, 1 skip, 2 fail with `EPERM` in `symlinkSync` during fixture setup (`project-initialization-test.js` cases 18 and 29); the four preview tests chained behind it pass when started directly. The same command passes completely on Linux: 81 of 81, no skip. |
| SCN-012 | five alternating rounds of `test:performance` against unchanged main | pass; median cold p95 2229.5 ms with the change and 2236.7 ms on unchanged main, median warm p95 574.7 ms and 579.9 ms; both within the bound fixed in the TP; all ten runs exit 0. Table in `evidence/PERFORMANCE-COMPARISON-02.md`. |

## Regression Proof

Each new regression test was run against the base implementation by temporarily restoring the library files from main and then restoring the change:

- reftable case: `repo_less` instead of `repository_bound` on base.
- run-lock: contention, empty/foreign/vanishing guard, retirement race, earlier-generation guard and inode-0 cases fail on base.
- archive in-flight recovery: base returns `run_step_recovery_required` at `archive_owner_witness_pending`.

## Known Environment Gaps

- This Windows account cannot create symbolic links. `project-initialization-test.js` cases 18 and 29 and `history-read-bounds-test.js` (part of `test:run-revision`) stop there with `EPERM` before they reach product code. All three pass on Linux with the same source, see `evidence/LINUX-SUITES-02.md`. Some other suites skip their file-symlink assertions on Windows with a visible message.
- The absolute performance limits passed in all eleven runs of 2026-12-22, contrary to the assumption in TP version 2. The distance to the cold limit is small on this machine (highest value 2474 ms of 2500 ms), so parallel load can still make the test fail here.
- macOS and the MCP server suite on Linux were not run; pull-request CI covers them.
- Physical power loss and real network filesystems with inode 0 are not reproduced (injection only, as planned).

## Decision

- decision: pass
