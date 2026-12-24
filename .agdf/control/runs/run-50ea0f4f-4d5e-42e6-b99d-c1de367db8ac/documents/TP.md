# TP: Fix regressions from PR #96 in lock reclaim, archive recovery and Git repository detection

Status: draft
Gate: TP
Gate approval: open
Based on: SD
Date: 2026-12-22
Owner: Maintainer
Traceability contract: criteria-chain-v1
Planning Decisions contract: tp-decisions-v1

## 1. Task List

Revision of 2026-12-22: this plan follows SD version 3. T-002 now covers retiring abandoned guards of any generation, SCN-010 and SCN-011 prove it, SCN-005 to SCN-007 name the cases that the code review added, and SCN-012 compares the MCP performance with unchanged main. The code and tests for T-001 to T-006 already exist in the working tree; after approval the evidence and all reviews are recorded again.

| task_id | Task | Owner | Dependencies |
|---|---|---|---|
| T-001 | Accept the reftable HEAD stub with reftable evidence in `packages/core/lib/repository-context-reader.js` (SDD-001) and add real-Git and negative cases to `packages/core/test/task-target-resolution-test.js` | Claude (agent) | none |
| T-002 | Classify live reclaim contention as plain `AGDF_RUN_WRITE_LOCKED` and make `readLock` tolerate vanishing or changing files and retire an abandoned `.reclaim` guard whichever lock generation it names in `packages/core/lib/owned-file-lock.js` (SDD-002); add a two-process contention case, a retirement race and a guard of an earlier generation to `packages/core/test/run-lock-test.js` | Claude (agent) | none |
| T-003 | Make the orphan `.reclaim` inspection after acquisition best-effort, re-throwing only caller checkpoint errors (SDD-003); add empty, foreign-host, vanishing and interrupted guard cases to `run-lock-test.js` | Claude (agent) | T-002 |
| T-004 | Add witness checkpoints to `atomicWrite`, deterministic index temporary path and checkpoints to `stageArchiveFiles`, and the bounded in-flight recognition, including the content check of the index temporary file, to `reconcileArchive` (SDD-004); export the new stages from `packages/core/test/fixtures/transaction-checkpoints.js` and add positive and foreign-file cases to `packages/core/test/run-command-revision-test.js` | Claude (agent) | none |
| T-005 | Add the optional `identity` function to `atomicWrite` and `withOwnedFileLock`, and remove own staged `.pending` and temporary files when identity fails (SDD-005); add inode-0 injection cases to `run-lock-test.js` | Claude (agent) | T-002 |
| T-006 | Run the affected suites, measure the Copilot payload and update `plugins/agdf/meta/copilot-payload-baseline.json` with a rationale; regenerate host compatibility evidence only if its check reports drift; compare the MCP performance with unchanged main (SDD-006) | Claude (agent) | T-001, T-002, T-003, T-004, T-005 |

## 2. Verification Traceability

| criterion_id | design_decision_id | task_id | scenario_id | expected_result | evidence |
|---|---|---|---|---|---|
| AC-001 | SDD-001 | T-001 | SCN-001 | A repository created with `git init --ref-format=reftable` and its linked worktree resolve as `repository_bound` with their own roots in `resolveRepositoryContextByMarker` and in the CLI `resolveRepositoryContext` | Output of `npm --prefix packages/cli run test:task-target-resolution` |
| AC-001 | SDD-001 | T-001 | SCN-002 | A hand-made `.git` with the stub HEAD but without `reftable/`, and a HEAD with `ref: refs/heads/a..b`, stay `repo_less` | Output of `npm --prefix packages/cli run test:task-target-resolution` |
| AC-002 | SDD-002 | T-002 | SCN-003 | While a second process holds the live `.reclaim` guard for a dead lock, `withOwnedFileLock` throws `AGDF_RUN_WRITE_LOCKED` without `lock_owner_status: unknown`, and `withOwnedFileLockWait` succeeds after that process releases | Output of `npm --prefix packages/cli run test:run-lock` |
| AC-002 | SDD-002 | T-002 | SCN-010 | When a competitor retires a dead `.reclaim` guard, reclaims the dead lock and holds its own lock while this process is about to claim the same guard, this process gets `AGDF_RUN_WRITE_LOCKED` without `lock_owner_status: unknown`, the guard is gone, and `withOwnedFileLockWait` succeeds after the competitor releases | Output of `npm --prefix packages/cli run test:run-lock` |
| AC-002 | SDD-002 | T-002 | SCN-011 | With a dead `.reclaim` guard that names an earlier lock generation beside a newer dead main lock, the next `withOwnedFileLock` runs the work once and neither the lock nor the guard remains | Output of `npm --prefix packages/cli run test:run-lock` |
| AC-003 | SDD-003 | T-003 | SCN-004 | With no main lock and an empty `.reclaim`, a current-format `.reclaim` written under another host name, or a `.reclaim` removed between publication and inspection, the work runs once, the lock is released, and the empty or foreign guard is left byte-identical | Output of `npm --prefix packages/cli run test:run-lock` |
| AC-003 | SDD-003 | T-003 | SCN-005 | The existing assertions still hold: a legacy or foreign guard next to an existing dead main lock keeps the acquisition refused, and an abandoned current-format guard is retired by the next acquisition; an error thrown by the caller checkpoint during that retirement reaches the caller, releases the acquired lock and leaves the guard | Output of `npm --prefix packages/cli run test:run-lock` |
| AC-004 | SDD-004 | T-004 | SCN-006 | A source-revision apply interrupted in a child process at each new stage (`archive_owner_witness_pending`, `archive_owner_witness_linked`, `archive_owner_index_before_rename`, `archive_witness_pending`, `archive_witness_linked`, `archive_index_before_rename`, `manifest_witness_linked`) is accepted by `source_revision.recover`, the operation's archive directories no longer exist, and the next apply is accepted; a failure thrown at `archive_index_after_rename` is rolled back in the same process and the next apply is accepted | Output of `node --test packages/core/test/run-command-revision-test.js` |
| AC-005 | SDD-004 | T-004 | SCN-007 | After an interruption each of these changes keeps `source_revision.recover` from being accepted and leaves every archive file byte-identical: an added `foreign.txt`, an extra entry in `.proof`, different bytes in the in-flight file, a witness with the same bytes on another inode, and an index temporary file with foreign content | Output of `node --test packages/core/test/run-command-revision-test.js` |
| AC-006 | SDD-005 | T-005 | SCN-008 | `withOwnedFileLock` with an injected inode-0 identity throws `AGDF_FILE_IDENTITY_UNAVAILABLE` with `lock_phase: acquire` and leaves no `.pending` file; `atomicWrite` whose injected identity fails only for the created temporary file throws the same code and leaves no `.tmp-` file | Output of `npm --prefix packages/cli run test:run-lock` |
| AC-007 | SDD-006 | T-006 | SCN-009 | The run-lock, run-step-transaction, task-target-resolution and run-command-flow scripts, the MCP server tests and `payload-budget-test.js` pass after the baseline update | Recorded command output in the Run evidence |
| AC-007 | SDD-006 | T-006 | SCN-012 | In at least five alternating runs each of `test:performance` on the change and on unchanged main 20e29bb4 without parallel load, the median of the measured p95 values with the change exceeds the median of unchanged main by no more than the spread (maximum minus minimum) of the unchanged runs, for cold `tools/list` and for warm dispatch | Table of all measured values in the Run evidence |

## 3. Test Plan

Reuse: existing suites already cover lock publication, reclaim after a dead inspector and archive interruption at the existing checkpoints; they stay unchanged and must keep passing. New proof is limited to the five regressions, the abandoned guard of an earlier generation and the negative cases per relaxation. Checking is sufficient when every scenario below passes locally on Windows and the pull-request CI passes on its platforms; CI results are outside this Run and are reported separately. SCN-012 does not replace SCN-009: the absolute limits of `test:performance` already fail on unchanged main on this machine, so SCN-009 stays incomplete here until pull-request CI proves them.

| criterion_id | scenario_id | test_route | environment | prerequisites_permissions | owner | expected_evidence | unavailable_action |
|---|---|---|---|---|---|---|---|
| AC-001 | SCN-001 | `npm --prefix packages/cli run test:task-target-resolution` | Local Windows 11, Node 22, Git 2.53 | Git with `--ref-format=reftable` | Claude (agent) | Passing test output naming the reftable cases | If Git lacks reftable support, the case logs a visible skip and the gap is recorded in QA |
| AC-001 | SCN-002 | `npm --prefix packages/cli run test:task-target-resolution` | Local Windows 11, Node 22 | Write access to a temporary directory | Claude (agent) | Passing test output | Record the failure in QA and fix before QA |
| AC-002 | SCN-003 | `npm --prefix packages/cli run test:run-lock` | Local Windows 11, Node 22 | Ability to start child Node processes | Claude (agent) | Passing test output | Record the failure in QA and fix before QA |
| AC-002 | SCN-010 | `npm --prefix packages/cli run test:run-lock` | Local Windows 11, Node 22 | Ability to start child Node processes | Claude (agent) | Passing test output | Record the failure in QA and fix before QA |
| AC-002 | SCN-011 | `npm --prefix packages/cli run test:run-lock` | Local Windows 11, Node 22 | Ability to start child Node processes | Claude (agent) | Passing test output | Record the failure in QA and fix before QA |
| AC-003 | SCN-004 | `npm --prefix packages/cli run test:run-lock` | Local Windows 11, Node 22 | Write access to a temporary directory | Claude (agent) | Passing test output | Record the failure in QA and fix before QA |
| AC-003 | SCN-005 | `npm --prefix packages/cli run test:run-lock` | Local Windows 11, Node 22 | Ability to start child Node processes | Claude (agent) | Passing existing test output | Record the failure in QA and fix before QA |
| AC-004 | SCN-006 | `node --test packages/core/test/run-command-revision-test.js` | Local Windows 11, Node 22 | Ability to start child Node processes | Claude (agent) | Passing test output per stage | Record the failure in QA and fix before QA |
| AC-005 | SCN-007 | `node --test packages/core/test/run-command-revision-test.js` | Local Windows 11, Node 22 | Ability to start child Node processes | Claude (agent) | Passing test output | Record the failure in QA and fix before QA |
| AC-006 | SCN-008 | `npm --prefix packages/cli run test:run-lock` | Local Windows 11, Node 22 | none | Claude (agent) | Passing test output | Record the failure in QA and fix before QA |
| AC-007 | SCN-009 | `npm --prefix packages/cli run test:run-lock`, `test:run-step-transaction`, `test:task-target-resolution`, `test:run-command-flow`, `npm --prefix packages/mcp-server test`, `node packages/cli/scripts/payload-budget-test.js` | Local Windows 11, Node 22 | Built packages where a script requires them (`npm run build:prepare` if a test reports a missing build) | Claude (agent) | All commands exit 0 | Record the failing command and its output in QA; do not claim AC-007 |
| AC-007 | SCN-012 | `npm --prefix packages/mcp-server run test:performance`, alternating between the change and the library files of 20e29bb4, with `npm run build:prepare` after each switch | Local Windows 11, Node 22, no other test suite running | Working tree changes are backed up and restored byte-identically after the measurement | Claude (agent) | Table of all measured values and the restored diff | Record the values in QA; do not claim that the change is performance-neutral |

## Planning Decisions

| Decision | Source | Status | Resolution | Owner |
|---|---|---|---|---|
| Whether new archive checkpoints run in every transaction loop | SD: Whether new archive checkpoints run in every transaction loop | resolved | The new stages are exported as a separate list `archiveInFlightStages` and used only by `run-command-revision-test.js`; the shared `archiveStages` list stays unchanged so the other five transaction tests keep their runtime | Maintainer |
| Placement of new tests | TP | resolved | Only existing test files are extended, so `scripts/ci-test-domains.mjs` needs no change | Maintainer |
| How the MCP performance is judged when the absolute limits fail on unchanged main | TP | resolved | Alternating comparison with a bound fixed before the measurement (SCN-012); the open absolute limits are reported in QA and never claimed as passed | Maintainer |

## 4. Brownfield Scope

- `packages/core/lib/repository-context-reader.js` and its consumer `packages/cli/lib/repository-context.js` (no change planned there).
- `packages/core/lib/owned-file-lock.js` with all exported functions and the MCP executor callers in `packages/mcp-server/src/worker.js` (no change planned there).
- `packages/core/lib/control-state/run-archive-ownership.js` and `run-step-transaction.js`.
- `packages/core/test/fixtures/transaction-checkpoints.js` and its five importing tests.
- `plugins/agdf/meta/copilot-payload-baseline.json` and `packages/cli/scripts/payload-budget-test.js`.

## 5. Out Of Scope

- Code from PR #89 or PR #84, other review findings and any change to `worker.js` or `repository-context.js`.
- Lock record, guard or archive format changes and MCP error contract changes.
- Version bump, release, commit, push or pull request.

## 6. Risks And Blockers

- Revise: the two-process contention test depends on timing; it must synchronize through a marker file rather than fixed sleeps.
- Warn: this machine cannot create symbolic links, so the symlink cases of `project-initialization-test.js` and `history-read-bounds-test.js` need pull-request CI.
- Warn: Windows delete-pending semantics can make guard removal transiently fail; the best-effort orphan check must not mask that as success in tests.
- Block QA: any relaxation in `reconcileArchive` that removes a file without the order, path, identity and content proofs from SDD-004.

## 7. Next Step

Review this task and test plan and approve only with:

`Approval: TP`

## AGDF Approval Summary (de; source=en)

- Aufgaben: T-001 reftable-Erkennung, T-002 wiederholbares Warten bei Sperr-Konkurrenz und Aufräumen toter `.reclaim`-Dateien jeder Sperrgeneration, T-003 fehlertolerante Prüfung liegengebliebener `.reclaim`-Dateien, T-004 Wiederherstellung abgebrochener Archive, T-005 Diagnose und Aufräumen bei `ino` 0, T-006 Prüfläufe und Copilot-Budget.
- Szenarien: SCN-001 bis SCN-012 decken AC-001 bis AC-007 und SDD-001 bis SDD-006 ab, darunter die Negativtests: Platzhalter ohne `reftable`-Verzeichnis (SCN-002) und fremde oder veränderte Dateien im Archiv (SCN-007).
- Neu gegenüber der freigegebenen Fassung: SCN-010 (zwei Prozesse räumen dieselbe tote `.reclaim`-Datei auf), SCN-011 (tote `.reclaim`-Datei einer früheren Sperre neben einer neueren toten Sperre), SCN-012 (Leistungsvergleich mit dem unveränderten main) sowie die ergänzten Fälle in SCN-005 bis SCN-007. Code und Tests dazu liegen bereits im Arbeitsverzeichnis; nur die Messung zu SCN-012 fehlt noch.
- Offen auf diesem Rechner: Die festen Grenzwerte von `test:performance` werden auch ohne die Änderung verfehlt, und symbolische Links lassen sich hier nicht anlegen. SCN-009 bleibt deshalb lokal unvollständig, bis die CI eines Pull Requests beides belegt. In der QA lege ich dir das als offene Punkte vor.
- Testwege: Erweiterung bestehender Testdateien (`task-target-resolution-test.js`, `run-lock-test.js`, `run-command-revision-test.js`), lokal unter Windows 11 mit Node 22 und Git 2.53; CI des späteren Pull Requests liegt außerhalb dieses Runs.
- Entscheidungen: Die Leistung wird mit einer vorab festgelegten Grenze abwechselnd gegen den unveränderten main gemessen. Neue Archiv-Checkpoints laufen nur im Revisionstest, damit fünf andere Transaktionstests nicht länger dauern; keine neuen Testdateien, daher keine Änderung an der CI-Zuordnung.
- Nicht enthalten: Code aus PR #89 oder #84, Formatänderungen, Version, Release, Commit und Push.
- Risiken: Der Konkurrenztest muss über eine Markierungsdatei statt fester Wartezeiten synchronisieren; jede Archiv-Lockerung ohne vollständigen Eigentumsnachweis blockiert die QA.