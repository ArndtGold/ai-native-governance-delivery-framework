# UR: Fix regressions from PR #96 in lock reclaim, archive recovery and Git repository detection

Status: draft
Gate: UR
Gate approval: open
Requirements clarification: complete
Preview requirement: none
Date: 2026-12-21
Owner: Maintainer

## 1. Problem

A code review of PR #96 (merged into main as 10baa5b5 and part of the 0.33.0 source candidate) found five regressions in shared Core primitives. Each can block normal work where 0.32.0 worked:

1. Git detection: repositories that use Git's reftable ref backend are no longer recognized. Git writes the HEAD stub `ref: refs/heads/.invalid` there. `validHead` in `packages/core/lib/repository-context-reader.js` rejects any ref part starting with a dot, `repositoryMarker` returns `indeterminate`, and the CLI `resolveRepositoryContext` now requires that marker before `git rev-parse`. target-check reports that the project cannot be verified.
2. Concurrent lock reclaim: when two writers find the same abandoned lock, the loser sees the live `.reclaim` guard of the winner, `retireInspector` throws `lock_owner_status: unknown`, and `retryableAcquisition` never retries it (`packages/core/lib/owned-file-lock.js`). Before PR #96 the same case was a retryable `AGDF_RUN_WRITE_LOCKED`. `readLock` can also fail with raw ENOENT or `unknown` when a file disappears between its reads.
3. Orphan guard check: after a successful acquisition `withOwnedFileLock` inspects any existing `.reclaim`. An empty guard left by a 0.32.x crash, a guard written under a different `hostname()` or a guard that disappears during the read throws `unknown` inside the work section. Every write to that resource then fails until the file is deleted by hand.
4. Archive recovery: `reconcileArchive` in `packages/core/lib/control-state/run-archive-ownership.js` refuses any temporary file or witness link without a recorded slot and any extra file in `.proof`. Exactly these states arise when a worker is terminated (for example at the 10 s MCP deadline) between `openSync(temp)`, `linkSync(witness)` and the `index.json` update, including the index's own `index.json.tmp-*`. The Run then stays in `AGDF_RUN_STEP_RECOVERY_REQUIRED` permanently. The previous code accepted matching partial temporary files.
5. File identity: `fileIdentity` requires `ino > 0` and is now used by `atomicWrite`, `publishOwnedLock` and `withOwnedFileLock`. On a filesystem that reports `ino` 0 no AGDF file can be written, and because cleanup depends on the same identity, `.pending` and `.tmp-` files are left behind.

## 2. Goal

Restore working behavior for these five cases while keeping the protections PR #96 introduced: AGDF still never removes a live or foreign lock, guard or archive file whose ownership it cannot prove.

## Affected Users

- Maintainers and teams using AGDF through the MCP server or CLI in Codex and Claude Code with the 0.33.0 candidate.
- Projects that use Git's reftable backend.
- Teams with several concurrent sessions or workers after a crash of the MCP server.
- Installations upgraded from 0.32.x that kept a stale `.reclaim` guard.
- Projects on filesystems that report no inode number.
- Runs interrupted while a source revision is archived.

## 3. Scope

- Git detection: accept the reftable HEAD stub (`ref: refs/heads/.invalid`) as a valid repository marker in the main and linked-worktree layouts, and keep the remaining HEAD validation.
- Lock reclaim contention: a live reclaim guard for the same abandoned victim yields a retryable lock error without the `unknown` owner status. Files that disappear while `readLock` reads them count as absent.
- Orphan guard check: an unreadable, foreign or vanishing `.reclaim` never fails a lock that was already acquired. Only provably abandoned guards in the current format are retired.
- Archive recovery: rollback recognizes interrupted staging states that the same transaction produced (unrecorded temporary file or witness of this operation, its own `index.json` temporary files in `.proof`) when identity or content proves ownership, removes them and leaves the Run usable. Foreign or unexplained content is still refused.
- File identity: define and implement the behavior for `ino` 0 (fallback comparison or an explicit unsupported-filesystem diagnosis) and make sure staged lock and temporary files are removed when the identity check fails.
- Regression tests for each of the five cases in the existing Core test suites, plus any derived files the repository requires after a Core change (integrity mirrors, payload baselines).

## 4. Non-Goals

- No change to the lock record format, guard file names or the MCP tool error contract beyond restoring the retry classification.
- No changes to code from PR #89 or PR #84 and no other review findings.
- No version bump, release, commit, push or pull request without a separate explicit request.

## 5. Acceptance Signals

- A repository fixture with the reftable HEAD stub resolves as `repository_bound` in the marker reader and in the CLI repository context.
- In a simulated concurrent reclaim the losing writer receives a retryable lock error, not `lock_owner_status: unknown`, and succeeds after the winner releases.
- With a leftover empty or foreign-host `.reclaim` and no main lock, `withOwnedFileLock` runs the work and releases normally.
- An archive interrupted at each checkpoint between opening the temporary file, linking the witness and updating the index is rolled back by recovery, and the Run accepts the next step. A foreign file in the archive still blocks recovery.
- With an injected `ino` of 0, a write either succeeds through the fallback or fails with a clear diagnosis, and no `.pending` or `.tmp-` file remains.
- The existing Core, MCP server and CLI test suites pass.

## 6. Existing Source Of Truth

- `packages/core/lib/owned-file-lock.js` (atomicWrite, fileIdentity, readLock, tryGuard, retireInspector, reclaimAbandonedLock, withOwnedFileLock).
- `packages/core/lib/control-state/run-archive-ownership.js` and its caller `packages/core/lib/control-state/run-step-transaction.js`.
- `packages/core/lib/repository-context-reader.js` and `packages/cli/lib/repository-context.js`.
- `packages/mcp-server/src/worker.js` (executor release of locks and guards after thread exit).
- Existing tests: `packages/core/test/run-lock-test.js`, `packages/core/test/task-target-resolution-test.js`, `packages/core/test/run-command-revision-test.js`, `packages/mcp-server/test/worker-lock-release.test.js`.
- PR #96 commit messages b699321d, cbd1603d and 447a85b0 for the intended protections.

## 7. Risks And Unknowns

- Whether filesystems with `ino` 0 occur on supported platforms is unconfirmed. The design must choose between fallback and an explicit refusal.
- Relaxing ownership checks could reopen the risks PR #96 closed. Every relaxation must keep proof that the file belongs to the same operation or an abandoned owner.
- Race windows need deterministic test injection; existing checkpoint hooks may not cover every point.
- A Core change can require regenerated integrity mirrors, runtime digests or payload baselines; the exact chain must be confirmed during analysis.

## 8. Next Step

Review this UR and approve only with:

`Approval: UR`

After approval, Brownfield Review and Mode/Slice routing decide the delivery path.

## AGDF Approval Summary (de; source=en)

- Problem: Der Review von PR #96 hat fünf Regressionen in gemeinsamen Core-Bausteinen gefunden: reftable-Repositories werden nicht mehr erkannt, gleichzeitiges Aufräumen einer verwaisten Sperre scheitert ohne Wiederholung, eine liegengebliebene `.reclaim`-Datei blockiert jeden Schreibvorgang, ein abgebrochenes Archivschreiben macht einen Run dauerhaft unwiederherstellbar, und Dateisysteme ohne Inode-Nummer können nichts mehr schreiben.
- Ziel: Diese fünf Fälle funktionieren wieder wie in 0.32.0, ohne die Schutzmaßnahmen aus PR #96 aufzugeben: Fremde oder lebende Sperren, Guards und Archivdateien werden weiterhin nie entfernt.
- Betroffene: Teams mit dem 0.33.0-Kandidaten in Codex und Claude Code, insbesondere mit reftable-Repositories, parallelen Sitzungen, Updates von 0.32.x, Netzlaufwerken oder abgebrochenen Revisionsläufen.
- Umfang: Korrekturen in Sperrlogik, Archiv-Wiederherstellung und Git-Erkennung samt Regressionstests je Fall sowie nötige abgeleitete Dateien.
- Nicht enthalten: Formatänderungen an Sperren, Änderungen aus PR #89 oder #84, weitere Review-Befunde, Version, Release, Commit oder Push.
- Abnahmesignale: Je Fall ein Test, der das Fehlverhalten nachstellt und nach der Korrektur besteht; bestehende Core-, MCP- und CLI-Tests bleiben grün.
- Quellen: `owned-file-lock.js`, `run-archive-ownership.js`, `run-step-transaction.js`, `repository-context-reader.js`, `repository-context.js`, `worker.js` und die zugehörigen Tests.
- Risiken: Unklar ist, ob Dateisysteme mit `ino` 0 real vorkommen; jede Lockerung muss den Eigentumsnachweis erhalten; Wettlaufsituationen brauchen gezielte Test-Einstiegspunkte.
- Nächster Schritt: Freigabe mit `Approval: UR`, danach Brownfield Review und Wahl des Lieferwegs.