# PRD: Fix regressions from PR #96 in lock reclaim, archive recovery and Git repository detection

Status: draft
Gate: PRD
Gate approval: open
Based on: UR
Date: 2026-12-21
Owner: Maintainer
Traceability contract: criteria-chain-v1

## 1. Product Scope

Restore five behaviors of shared AGDF Core primitives that PR #96 (merge 10baa5b5) regressed, as defined by the approved UR of this Run:

1. Git repositories that use the reftable ref backend are recognized as projects again.
2. A writer that loses a concurrent reclaim of the same abandoned lock waits and retries instead of failing with an unconfirmed lock owner.
3. A leftover, unreadable, foreign or vanishing reclaim guard never makes an already acquired lock fail.
4. A Run whose source-revision archive was interrupted while it was being written can be recovered and used again.
5. Writing on a filesystem that reports no inode number either works or stops with a clear diagnosis, and leaves no staged lock or temporary file behind.

The protections introduced by PR #96 stay in force: AGDF never removes a live or foreign lock, guard or archive file whose ownership it cannot prove.

## 2. UX Intent And Success

- ui_ux_impact: none
- ux_intent_definition: not_applicable, because the Brownfield Review classified UI/UX impact as none; no Cockpit, Companion or chat presentation changes.
- primary_user_intent: A maintainer using AGDF through Codex, Claude Code or the CLI expects run steps, approvals and target checks to keep working in the five situations listed in the Product Scope.
- success_signal: The affected command completes, or waits and retries as it did in 0.32.0, instead of stopping with `lock_owner_unconfirmed`, `run_step_recovery_required` or an unverifiable project.
- primary_decision_or_action: not_applicable, because the fix introduces no new user decision; existing approvals and run steps are unchanged.

## 3. Working Modes And Effective State

| working_mode | effective_state | visible_state_types | effective_state_authority | primary_state_presentation_owner |
|---|---|---|---|---|
| Target resolution (CLI and MCP) | Project bound to its Git repository root | `repository_bound` or `repo_less` with reason code | Core repository marker reader and CLI repository context | Dispatcher target result and target-check output |
| Run writes under an owned file lock | Lock held by exactly one live writer; abandoned locks reclaimable | Accepted write, retryable `run_write_locked`, or `lock_owner_unconfirmed` | Core owned file lock | MCP tool result and recovery hint |
| Run-step transaction with source-revision archive | Run at committed or rolled-back revision; no pending journal | Accepted step or `run_step_recovery_required` | Core run-step transaction and archive ownership | MCP tool result and gate-check status |

## 4. Activation, Blockers, Recovery And Transitions

- activation_and_deactivation: The fixed behavior is active in every Core consumer after the change ships; no setting or migration is required.
- blockers_and_visible_next_actions: A lock held by a live writer remains a retryable wait; a lock or file of unknown or foreign ownership remains a visible stop with the existing recovery hint.
- recovery_paths: Transient contention is retried by the existing bounded waiter. An interrupted archive is rolled back by the existing pending-step recovery. Leftover guards are ignored or retired without manual deletion.
- relevant_state_transitions: Abandoned lock to reclaimed lock (trigger: next writer; failure: retryable wait while another reclaimer is active). Pending archive journal to rolled-back Run (trigger: recovery or next step; failure: foreign content keeps recovery required). Unverified working directory to bound project (trigger: target resolution with reftable HEAD stub).

## 5. Acceptance Criteria

- criterion_id: AC-001
  - working_mode: Target resolution (CLI and MCP)
  - source_state: Repository whose `.git/HEAD` (or linked worktree HEAD) contains the reftable stub `ref: refs/heads/.invalid`
  - expected_effective_state: The marker reader and the CLI repository context both return `repository_bound` with the repository root
  - observable_success: A test fixture with the reftable HEAD stub resolves as `repository_bound`; a HEAD with an invalid ref such as `ref: refs/heads/a..b` is still rejected
  - required_evidence: Automated test in the task target resolution suite
- criterion_id: AC-002
  - working_mode: Run writes under an owned file lock
  - source_state: A lock record of a dead owner exists and another writer currently holds the live reclaim guard for that same record
  - expected_effective_state: The second writer receives a retryable lock error without `lock_owner_status: unknown` and acquires the lock after the first writer releases
  - observable_success: In a deterministic contention test the losing writer's error is retryable and its write succeeds on retry
  - required_evidence: Automated test in the run lock suite using existing checkpoint hooks
- criterion_id: AC-003
  - working_mode: Run writes under an owned file lock
  - source_state: No main lock exists, and a `.reclaim` file is present that is empty (0.32.x format), was written under another host name, or disappears during inspection
  - expected_effective_state: The writer acquires the lock, runs its work and releases; an abandoned current-format guard is retired, any other guard file is left untouched
  - observable_success: Each of the three leftover variants lets the write complete; a live current-format guard of another owner is neither removed nor causes a failure
  - required_evidence: Automated tests in the run lock suite
- criterion_id: AC-004
  - working_mode: Run-step transaction with source-revision archive
  - source_state: A source-revision step was interrupted after the archive temporary file was opened, after the witness link was created, or while the proof index was being rewritten
  - expected_effective_state: Recovery rolls the step back, removes only the files that the interrupted operation provably wrote, and the Run accepts the next step
  - observable_success: For each interruption point the next run step or explicit recovery succeeds and the archive directories of the interrupted operation are gone
  - required_evidence: Automated interruption tests at each checkpoint in the run command revision suite
- criterion_id: AC-005
  - working_mode: Run-step transaction with source-revision archive
  - source_state: An interrupted archive additionally contains a file that the interrupted operation did not write
  - expected_effective_state: Recovery still refuses and the Run stays `run_step_recovery_required`; no file is removed
  - observable_success: The foreign file and all archive files remain in place after the recovery attempt
  - required_evidence: Automated negative test in the run command revision suite
- criterion_id: AC-006
  - working_mode: Run writes under an owned file lock
  - source_state: The filesystem reports `ino` 0 for files and directories (simulated through an injected stat result)
  - expected_effective_state: Writes and lock acquisition either succeed through a defined fallback or fail with a named diagnosis; staged `.pending` and `.tmp-` files are removed in both cases
  - observable_success: After the attempt the target directory contains no `.pending` or `.tmp-` file and the outcome matches the behavior defined in the SD
  - required_evidence: Automated test in the run lock suite with an injected stat adapter
- criterion_id: AC-007
  - working_mode: Run writes under an owned file lock
  - source_state: Unchanged repository state after the fixes
  - expected_effective_state: Existing Core, MCP server and CLI suites pass and repository-derived checks (payload budget, integrity) are consistent
  - observable_success: `npm run verify:ci` stages for core, transactions and MCP pass; the Copilot payload budget check passes with a documented baseline
  - required_evidence: Recorded command output of the relevant verification stages

## 6. Non-Goals

- No change to the lock record format, guard file names, archive layout or the MCP tool error contract beyond restoring the retry classification.
- No change to code delivered by PR #89 or PR #84 and no other review findings.
- No version bump, release, commit, push or pull request without a separate explicit request.

## 7. Users And Roles

- Maintainers and teams using AGDF 0.33.0 through Codex, Claude Code or the CLI are affected.
- The Maintainer is the PRD owner and decides acceptance and release.

## 8. Constraints

- Ownership protections from PR #96 must remain: no removal of live or foreign locks, guards or archive files.
- Windows, macOS and Linux behavior must stay consistent; existing Windows rename and unlink retry behavior is kept.
- No new runtime dependency; the Copilot payload stays within a documented budget.

## 9. Evidence Requirements

- One automated regression test per criterion AC-001 to AC-006 that fails on the current main and passes after the fix.
- Output of the affected verification stages for AC-007.
- A code review of the diff before QA.

## 10. Risks And Open Questions

- Relaxing ownership checks could reopen the risks PR #96 closed; AC-003 and AC-005 guard against this.
- Race windows need deterministic test injection; if existing checkpoints do not reach a window, the SD names the added test seam.
- Whether `ino` 0 occurs on supported platforms is unconfirmed; AC-006 accepts both defined outcomes.

## Approval Decisions

| Decision | Timing | Status | Resolution | Owner |
|---|---|---|---|---|
| How the orphan guard check treats unreadable, foreign or vanishing `.reclaim` files | before_prd | resolved | Ignore them for an already acquired lock; retire only provably abandoned current-format guards (approved UR scope) | Maintainer |
| Behavior for filesystems that report `ino` 0: fallback comparison or explicit diagnosis | later_sd | deferred | SD chooses one; both satisfy AC-006 | Maintainer |
| Retry classification of a live reclaim guard (no owner status or `live`) | later_sd | deferred | SD chooses one; both satisfy AC-002 | Maintainer |

## 11. Next Step

Present this PRD only after every `before_prd` row is `resolved` with a concrete answer and the named PRD Owner is filled. Then review and approve only with:

`Approval: PRD`

The approval confirms the specified behavior, scope and criteria and permits the existing SD step.

## AGDF Approval Summary (de; source=en)

- Ziel: Fünf durch PR #96 entstandene Regressionen in gemeinsamen Core-Bausteinen beheben, ohne die Schutzmaßnahmen aus PR #96 aufzugeben: Lebende oder fremde Sperren, Guards und Archivdateien werden weiterhin nie entfernt.
- Umfang: Git-Erkennung für reftable-Repositories, wiederholbares Warten bei gleichzeitigem Aufräumen einer verwaisten Sperre, Umgang mit liegengebliebenen `.reclaim`-Dateien, Wiederherstellung abgebrochener Archivschreibvorgänge und definiertes Verhalten bei fehlender Inode-Nummer; je Fall ein Regressionstest. Nicht enthalten sind Formatänderungen, Code aus PR #89 oder #84, Version, Release, Commit und Push.
- Entscheidungen: Unlesbare, fremde oder verschwindende `.reclaim`-Dateien werden bei bereits erworbener Sperre ignoriert, nur nachweislich verwaiste Guards im aktuellen Format werden aufgeräumt (entschieden). Verhalten bei `ino` 0 und die genaue Fehlerklasse beim Warten legt das SD fest.
- AC-001: Ein Repository mit dem reftable-Platzhalter in HEAD wird in Marker-Leser und CLI als `repository_bound` erkannt; ungültige Refs werden weiter abgelehnt.
- AC-002: Wer bei gleichzeitigem Aufräumen derselben verwaisten Sperre verliert, erhält einen wiederholbaren Sperrfehler ohne `unknown` und schreibt nach der Freigabe erfolgreich.
- AC-003: Leere, hostfremde oder verschwindende `.reclaim`-Dateien verhindern keinen Schreibvorgang; ein lebender Guard eines anderen Besitzers bleibt unberührt.
- AC-004: Ein an jedem Unterbrechungspunkt abgebrochenes Archivschreiben wird zurückgerollt, und der Run nimmt den nächsten Schritt an.
- AC-005: Liegt im abgebrochenen Archiv eine fremde Datei, verweigert die Wiederherstellung weiterhin und entfernt nichts.
- AC-006: Bei `ino` 0 gelingt der Schreibvorgang über einen definierten Ersatz oder endet mit klarer Diagnose; es bleiben keine `.pending`- oder `.tmp-`-Dateien zurück.
- AC-007: Die bestehenden Core-, MCP- und CLI-Prüfungen sowie das Copilot-Payload-Budget bleiben grün.