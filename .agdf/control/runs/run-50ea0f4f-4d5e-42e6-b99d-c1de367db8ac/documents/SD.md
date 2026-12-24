# SD: Fix regressions from PR #96 in lock reclaim, archive recovery and Git repository detection

Status: draft
Gate: SD
Gate approval: open
Based on: PRD
Date: 2026-12-22
Owner: Maintainer
Traceability contract: criteria-chain-v1
Design Decisions contract: sd-decisions-v1

## 1. Solution Overview

All five fixes stay inside the existing owners and keep their exported signatures, record formats and file names. Two regressions were reproduced on main (20e29bb4) before design:

- A reftable repository created with Git 2.53 (`git init --ref-format=reftable`) and its linked worktree both resolve as `repo_less / not_in_git_worktree` through `resolveRepositoryContextByMarker`. Git writes `ref: refs/heads/.invalid` into `HEAD` and creates a `reftable` directory in the main and in each worktree admin directory.
- An empty `RUN_STATE.md.lock.reclaim` without a main lock makes `withOwnedFileLock` throw `AGDF_RUN_WRITE_LOCKED` with `lock_owner_status: unknown`; the work never runs.

The design restores 0.32.0 behavior for the five cases by (1) accepting the reftable HEAD stub only with reftable evidence, (2) classifying live reclaim contention as a retryable lock error and retiring abandoned guards of any generation, (3) making the orphan-guard inspection after acquisition best-effort, (4) letting archive rollback recognize and remove the in-flight files of its own interrupted operation, and (5) failing explicitly with cleanup when a filesystem reports inode 0.

Revision of 2026-12-22: code review found that the first version of SDD-002 left one permanent dead end. A guard whose inspector had died and which named an earlier lock generation kept every later reclaim busy, contrary to the PRD recovery path "Leftover guards are ignored or retired without manual deletion". SDD-002 now retires such a guard. SDD-002 and SDD-004 also state three details that the review made precise. Scope, interfaces and all other decisions are unchanged.

## 2. Ownership And Source Of Truth

- `packages/core/lib/repository-context-reader.js` owns repository marker validation; `packages/cli/lib/repository-context.js` consumes it unchanged.
- `packages/core/lib/owned-file-lock.js` owns `atomicWrite`, `fileIdentity`, lock acquisition, reclaim guards and executor release functions.
- `packages/core/lib/control-state/run-archive-ownership.js` owns archive staging proofs and reconciliation; `run-step-transaction.js` calls it unchanged.
- `packages/core/test/fixtures/transaction-checkpoints.js` owns the shared list of interruption checkpoints used by the transaction tests.
- `plugins/agdf/meta/copilot-payload-baseline.json` owns the Copilot payload budget.

## 3. Architecture Decisions

- SDD-001: `validHead` keeps its rules and additionally accepts exactly `ref: refs/heads/.invalid` when the admin directory (the `.git` directory or the worktree admin directory named by `gitdir:`) contains a `reftable` directory; no other dot-prefixed ref is accepted; rationale: Git's reftable backend writes this stub for compatibility and creates `reftable/` in every admin directory, verified with Git 2.53 for main repository and linked worktree; consequence: a corrupted HEAD that happens to equal the stub in a non-reftable repository stays rejected, and the CLI path still confirms the root with `git rev-parse`.
- SDD-002: Live reclaim contention throws the plain `lockError(path)` (message `AGDF_RUN_WRITE_LOCKED`, no forced owner status): in `reclaimAbandonedLock` when the existing `.reclaim` guard is not abandoned, and in `retireInspector` when a contender record is live or was replaced by a newer one; a record that another contender already retired counts as retired; an abandoned current-format `.reclaim` guard is retired through `retireInspector` whichever victim generation it names, after which reclaim of the current dead lock is attempted again; `readLock` retries up to three reads when the file changes, returns `null` when it disappears (including ENOENT during `readFileSync`) and throws a plain `lockError` after persistent churn; rationale: this is the 0.32.0 classification for the same situation, and the existing bounded waiter already retries it; only one main lock exists per path, so a victim other than the current lock is already gone, and refusing its dead guard would block the path until someone deletes the file by hand, which happens when an inspector dies after removing its victim and the next writer dies before retiring that guard; consequence: a reclaimer that stays alive longer than the wait bound ends as a normal busy lock instead of an unconfirmed owner, while unparseable or foreign-format guards keep `unknown`.
- SDD-003: In `withOwnedFileLock` the inspection of an existing `.reclaim` after successful acquisition becomes best-effort: errors from `inspector`/`retireInspector` are caught and the guard is left in place, except errors thrown by the caller-supplied `checkpoint`, which are re-thrown so test interruptions keep working; only an abandoned current-format guard for another victim is retired; rationale: holding the lock already proves exclusive ownership of the resource, and the PRD decided that unreadable, foreign or vanishing guards are ignored; consequence: a legacy empty guard from 0.32.x remains on disk and still blocks reclaim of a future abandoned main lock exactly as in 0.32.0 (covered by the existing `run-lock-test` assertions).
- SDD-004: Archive staging and reconciliation recognize the in-flight files of their own operation: `stageArchiveFiles` writes `index.json` through a deterministic temporary path made of `index.json.tmp-` followed by the journal operation id, and passes `index_*` checkpoints; `atomicWrite` emits `witness_pending` (temp exists, no witness) and `witness_linked` (witness exists, slot not yet recorded) only when a witness is supplied; in rollback `reconcileArchive` accepts exactly one unrecorded entry, which must be the next name after the recorded slots in staging order, whose temporary file and witness carry no final file, share one identity when both exist, and whose bytes are a prefix of the expected snapshot bytes; a missing `index.json` in rollback is treated as an empty `writing` index when only `OWNER.json` is in flight; the operation-specific index temporary file is removed in rollback and commit only when it stays within the index size bound and its bytes start like an index of exactly this operation and archive digest; once a witness is linked, `atomicWrite` leaves the temporary file in place on a later error so that temporary file and witness stay one recognizable pair; rationale: staging is strictly sequential, so at most one file can be in flight, and name, identity and expected content together prove that it belongs to the interrupted operation; consequence: commit-mode checks stay strict, any other unrecorded, foreign or non-matching file still fails closed with `AGDF_RUN_STEP_RECOVERY_REQUIRED`.
- SDD-005: Inode 0 is diagnosed, not emulated: `fileIdentity` keeps throwing `AGDF_FILE_IDENTITY_UNAVAILABLE`; `publishOwnedLock` and `atomicWrite` remove the staged `.pending` or temporary file by its exclusive path when identity cannot be established after `openSync(..., 'wx')` succeeded; `withOwnedFileLock` and `atomicWrite` accept an optional `identity` function (default `fileIdentity`) used only by tests to inject an inode-0 result; rationale: every PR #96 ownership proof depends on stable identities, and a fallback without identities would silently weaken them, while the exclusive token-named path is enough to clean up our own just-created file; consequence: projects on such filesystems get a named failure instead of working writes; the error keeps `lock_phase: acquire` and is not retried.
- SDD-006: Derived artefacts follow the existing chain: after the code change the payload budget test is run and `copilot-payload-baseline.json` is raised to the measured size with a rationale naming this Run; host compatibility evidence is regenerated with the existing generator only if its check reports drift; no new test files are added, so `scripts/ci-test-domains.mjs` stays unchanged; rationale: the 0.33.0 release left zero bytes of payload headroom and new core test files would need CI-domain registration; consequence: the baseline grows by the size of the fix, documented in its rationale field.

## 4. Integration Points

- Target resolution in CLI and MCP dispatch (`resolveRepositoryContext`, `resolveRepositoryContextByMarker`).
- Every `withOwnedFileLock` and `withOwnedFileLockWait` caller (run writers, planned entries, companion stores, installers, MCP lifecycle); signatures stay compatible because the new `identity` option is optional.
- Run-step transaction recovery (`recoverPendingRunStepLocked` calls `reconcileArchive` for rollback and commit).
- MCP worker executor release (`releaseAbandonedOwnedLock`, `releaseAbandonedGuard`), which benefits from the retryable classification without code change.

## 5. Constraints And Compatibility

- No change to lock record format, guard names (`.reclaim`, `.agdf-i-*`, `.agdf-c-*`), archive layout or MCP error reasons.
- Live or foreign locks, guards and archive files are never removed; every relaxation is limited by the proofs in SDD-002 to SDD-004.
- A guard is retired only when its owner process on this host is proven gone and its identity and bytes are unchanged under a claim; the generation it names grants no permission on the current main lock.
- Windows rename/unlink retry behavior and the open-descriptor rename in `atomicWrite` stay unchanged.
- Existing checkpoint names and their order without a witness stay unchanged (asserted by `run-lock-test`).

## 6. Test And Evidence Strategy

Reuse existing suites and checkpoint hooks; add regression cases to existing files only.

- AC-001: `packages/core/test/task-target-resolution-test.js` creates a real reftable repository and linked worktree with `git init --ref-format=reftable` (skipped with a visible reason if the installed Git lacks reftable) and a hand-made stub without `reftable/` as negative case; checks marker reader and CLI repository context.
- AC-002, AC-003, AC-006: `packages/core/test/run-lock-test.js` (CLI script `test:run-lock`, CI stage `transactions`). Contention uses the existing child-process `interrupt` helper and the `claim_published`/`guard_published` checkpoints to hold a live guard; further AC-002 cases let two contenders retire the same dead guard and place a dead guard of an earlier generation beside a newer dead lock; AC-003 writes empty, foreign-host and vanishing guards; AC-006 injects an inode-0 `identity`.
- AC-004, AC-005: `packages/core/test/run-command-revision-test.js` and the shared `fixtures/transaction-checkpoints.js`; the new `archive_witness_pending`, `archive_witness_linked` and `archive_index_*` stages are interrupted in child processes, then recovery and the next step must succeed; a foreign file added to the interrupted archive must keep recovery refused.
- AC-007: `npm --prefix packages/cli run test:run-lock`, `test:run-step-transaction`, `test:task-target-resolution`, the core `revisions` domain, MCP server tests and `packages/cli/scripts/payload-budget-test.js`; results are recorded in the Run before QA. CI on a pull request remains the cross-platform proof and is outside this Run's local evidence.

Gaps: physical power loss and real network filesystems with inode 0 are not reproduced; the inode-0 behavior is proven through injection only.

## 7. Acceptance Traceability

| criterion_id | design_response | source_of_truth | design_decision_ids | compatibility_risk |
|---|---|---|---|---|
| AC-001 | Accept the reftable HEAD stub only with a `reftable` directory in the admin directory | `packages/core/lib/repository-context-reader.js` | SDD-001 | Low: other HEAD rules unchanged; CLI still confirms with `git rev-parse` |
| AC-002 | Plain retryable lock error for live reclaim contention; robust `readLock`; abandoned guards of any generation are retired so that a dead lock stays reclaimable | `packages/core/lib/owned-file-lock.js` | SDD-002 | Low: restores 0.32.0 classification; unknown-format guards keep `unknown`; retirement needs a proven dead owner |
| AC-003 | Best-effort orphan-guard inspection after acquisition | `packages/core/lib/owned-file-lock.js` | SDD-003 | Low: legacy guards still block reclaim of an existing dead lock as before |
| AC-004 | Rollback recognizes the single in-flight file and own index temporary file | `packages/core/lib/control-state/run-archive-ownership.js` | SDD-004 | Medium: relaxation is bounded by order, identity, name and content proofs |
| AC-005 | Every other unrecorded or foreign file still fails closed | `packages/core/lib/control-state/run-archive-ownership.js` | SDD-004 | Low: negative test per path keeps the PR #96 protection |
| AC-006 | Explicit `AGDF_FILE_IDENTITY_UNAVAILABLE` with cleanup of own staged files; test-only identity injection | `packages/core/lib/owned-file-lock.js` | SDD-005 | Low: affected filesystems fail visibly instead of writing |
| AC-007 | Existing suites plus payload baseline update through the existing chain | `scripts/verify-ci.mjs`, `plugins/agdf/meta/copilot-payload-baseline.json` | SDD-006 | Low: baseline grows by the measured fix size |

## 8. Risks And Open Questions

- The archive relaxation is the most sensitive change; code review must check that only the single next in-flight name can be removed.
- The reftable test depends on the local Git supporting `--ref-format=reftable`; CI runners with older Git skip it visibly.
- Extending `archiveStages` lengthens the long `expanded-source-revision-test`; TP decides whether the new stages run in all loops or only in `run-command-revision-test`.

## Design Decisions

| Decision | Timing | Status | Resolution | Owner |
|---|---|---|---|---|
| Behavior on filesystems that report inode 0 | before_sd | resolved | Explicit `AGDF_FILE_IDENTITY_UNAVAILABLE` with cleanup of own staged files (SDD-005) | Maintainer |
| Retry classification for live reclaim contention | before_sd | resolved | Plain `AGDF_RUN_WRITE_LOCKED` without forced owner status, as in 0.32.0 (SDD-002) | Maintainer |
| Abandoned guard that names an earlier lock generation | before_sd | resolved | Retire it after proving its owner gone, then reclaim the current dead lock (SDD-002, revised 2026-12-22) | Maintainer |
| Proof that an unrecorded archive entry belongs to the interrupted operation | before_sd | resolved | Next name in staging order, operation-specific path, shared identity, prefix of expected bytes (SDD-004) | Maintainer |
| Whether new archive checkpoints run in every transaction loop | later_tp | deferred | Execution detail; TP weighs coverage against the runtime of `expanded-source-revision-test` | Maintainer |

## 9. Next Step

Review this solution design and approve only with:

`Approval: SD`

## AGDF Approval Summary (de; source=en)

- Ziel: Die fünf Regressionen aus PR #96 in den bestehenden Core-Modulen beheben, ohne Formate, Dateinamen oder Fehlercodes zu ändern und ohne lebende oder fremde Dateien je zu entfernen.
- Umfang: Git-Erkennung (`repository-context-reader.js`), Sperrlogik (`owned-file-lock.js`), Archiv-Abgleich (`run-archive-ownership.js`), gemeinsame Test-Checkpoints und das Copilot-Payload-Budget; Regressionstests nur in bestehenden Testdateien.
- Entscheidungen: SDD-001 akzeptiert den reftable-Platzhalter in HEAD nur, wenn ein `reftable`-Verzeichnis existiert (mit Git 2.53 nachgestellt). SDD-002 meldet gleichzeitiges Aufräumen wieder als wiederholbares `AGDF_RUN_WRITE_LOCKED`; neu: Eine `.reclaim`-Datei, deren Besitzer nachweislich beendet ist, wird auch dann entfernt, wenn sie eine frühere Sperre nennt. Bisher hätte dieser Fall nach zwei Abstürzen dauerhaft blockiert. SDD-003 macht die Prüfung liegengebliebener `.reclaim`-Dateien nach der Sperrnahme fehlertolerant (nachgestellt: eine leere Datei blockiert heute jeden Schreibvorgang). SDD-004 lässt den Rückbau genau die eine gerade geschriebene Datei der eigenen Operation entfernen, belegt durch Reihenfolge, Pfad, Identität und Inhalt; alles andere bleibt gesperrt. Neu präzisiert: Auch die temporäre Indexdatei wird erst nach einer Inhaltsprüfung entfernt. SDD-005 meldet `ino` 0 ausdrücklich mit `AGDF_FILE_IDENTITY_UNAVAILABLE` und räumt eigene Stage-Dateien auf. SDD-006 hebt das Copilot-Budget um die gemessene Größe an.
- AC-001: SDD-001 in `repository-context-reader.js`.
- AC-002: SDD-002 in `owned-file-lock.js`.
- AC-003: SDD-003 in `owned-file-lock.js`.
- AC-004: SDD-004 in `run-archive-ownership.js`.
- AC-005: SDD-004, Negativtest mit fremder Datei.
- AC-006: SDD-005 mit testseitig injizierter Identität.
- AC-007: SDD-006 und die bestehenden Prüfläufe.
- Änderung gegenüber der freigegebenen Fassung: nur SDD-002 und zwei Präzisierungen in SDD-004; der Code setzt sie bereits um.
- Risiken: Die Archiv-Lockerung ist der heikelste Teil und braucht einen genauen Code-Review; der reftable-Test braucht Git mit reftable-Unterstützung; zusätzliche Checkpoints verlängern lange Tests.