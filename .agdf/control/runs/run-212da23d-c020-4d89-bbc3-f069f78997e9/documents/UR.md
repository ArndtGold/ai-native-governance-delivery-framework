# UR: Preserve concurrent approval requests in the Companion journal

Status: draft
Gate: UR
Gate approval: open
Requirements clarification: complete
Preview requirement: none
Date: 2026-12-06
Owner: AGDF

## 1. Problem
On PR #89 at commit 4a385140, the Windows Node.js 22 journal test submitted two distinct approval requests concurrently. One observer reported failure. A local reproduction that delayed the first reservation write by 650 ms produced the same result and only one journal event. The hosted log does not identify which filesystem operation delayed the Windows worker.

## 2. Goal
A reviewer sees each distinct concurrent approval request once in the Companion event history, even when a Windows writer temporarily holds the relevant file.

## Affected Users
People following approval requests in the Companion and maintainers relying on the Windows CI job for PR #89.

## 3. Scope
Correct contention handling in the existing journal path. Exercise two distinct requests and concurrent retries of one request. Commit and push the verified fix to the existing PR branch and check the complete GitHub workflow on that commit.

## 4. Non-Goals
Changes to gate decisions, approval authority, or the Companion layout are outside this correction.

## 5. Acceptance Signals
- With two distinct operation IDs, both observers succeed and the journal contains one approval-request event for each ID. The regression covers a deliberately delayed write that fails on the previous commit.
- With a repeated operation ID, exactly one observer publishes an event for the request.
- Waiting stays bounded and existing journal failure handling continues to protect the underlying tool result.
- The affected Windows job passes and the full CI run for the new head of PR #89 concludes successfully.

## 6. Existing Source Of Truth
The requirements follow the existing assertions in packages/mcp-server/test/companion-journal.test.js. The journal and shared locking implementation live in packages/core/lib/companion/journal.js and packages/core/lib/owned-file-lock.js. GitHub Actions run 47629874634 records the failing job.

## 7. Risks And Unknowns
Filesystem delays vary between runners. The delayed-write regression provides controlled local evidence. The Windows job on the pushed commit provides platform evidence. A failed journal write must never produce a second approval or replay the underlying tool action.

## 8. Next Step
Review the proposed correction and approve the UR.

## AGDF Approval Summary (de; source=en)
- Ziel: Der Begleiter zeigt unter Windows für zwei gleichzeitige, unabhängige Freigabeanfragen jeweils genau ein Ereignis. Dieselbe Anfrage erscheint auch bei gleichzeitiger Wiederholung nur einmal.
- Der Fehler ist im Journaltest von PR #89 und lokal bei einem um 650 Millisekunden verzögerten Schreibvorgang sichtbar. Der Windows-Lauf meldet keine genaue Ursache für die Verzögerung.
- Geprüft werden beide Fälle, eine begrenzte Wartezeit und das bestehende Verhalten bei Schreibfehlern. Die fachliche Freigabe bleibt beim Nutzer.
- Zum Abschluss wird die Korrektur auf den Branch von PR #89 gepusht. Maßgeblich ist das Ergebnis der gesamten GitHub-Prüfung für den neuen Commit einschließlich des betroffenen Windows-Jobs.