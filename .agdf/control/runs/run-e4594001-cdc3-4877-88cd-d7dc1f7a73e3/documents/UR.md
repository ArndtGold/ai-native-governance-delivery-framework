# UR: Fix PR 89 review findings in gate revision approval

Status: draft
Gate: UR
Gate approval: open
Requirements clarification: complete
Preview requirement: none
Date: 2026-12-03
Owner: repository owner (PR 89)

## 1. Problem

PR 89 (branch `codex/companion-revision-approval`, head `e8d43c84`) adds one-time approval of gate source revisions (schema 5 replacement records), paged chat delivery of candidate presentations and revision-aware document version status in the companion. A code review of that PR on 2026-12-03 found seven defects on the new path. They reject valid approvals, invalidate a prepared candidate without any change to it, report changes that are not there, break chat rendering or block recovery:

1. A replacement approval whose reply carries surrounding whitespace (for example `Approval: PRD` followed by a line break) is rejected with `AGDF_SOURCE_REVISIONS_INVALID`. The ordinary gate approval path accepts the same reply because it compares the trimmed reply (`revision-approval.js`, untrimmed `confirmation_digest`).
2. Preparing an ordinary gate presentation while a candidate revision is prepared adds a file to the revision archive closure. The archive digest changes and the unchanged candidate becomes `revision_preview_stale` at approval (`run-revision.js`, `collectRunRevisionClosure`).
3. The line comparison between the effective document and the candidate counts CRLF line endings and a UTF-8 byte order mark as changed lines, although the bound digests treat both texts as equal (`previewSourceRevision`, `compareRevisionLines`).
4. Candidate chat delivery cuts pages at a fixed 8192-byte boundary. A Markdown line (table row, heading, code fence, list item) can be split across two chat messages (`presentation-delivery.js`).
5. When a renewed Brownfield Review records a Mode/Slice decision that differs from the current one, the prerequisite check reports `blocked` with no reason and no way forward, so the revision can never be approved (`run-revision.js`, `candidatePrerequisites`).
6. `run-owned-outputs.js` now decodes owned outputs with `ignoreBOM: true`. Recovery of a pending run-step journal written by an earlier version fails when an owned output starts with a byte order mark.
7. The companion shows no document version number for CRLF or BOM documents, because `documentVersionFields` receives a raw byte digest while the version entries use the canonical text digest (`run-presentation.js`; also `approval-command.js`).

## 2. Goal

The revision approval path added by PR 89 behaves as reliably as the ordinary gate path. A deliberate approval is accepted in the same reply forms, a prepared candidate stays valid until the candidate, its basis or the run actually changes, the shown changes and version numbers match the bound text, chat delivery keeps Markdown lines whole, a changed Mode/Slice decision ends in an explained next step, and journals written by earlier versions remain recoverable.

## Affected Users

- Delivery owners who approve revised UR, PRD, SD or TP documents in chat or through the companion.
- Coding agents that prepare and deliver candidate revisions through MCP or the CLI.
- Companion users who read document versions and revision status.
- Maintainers who recover interrupted run steps after an upgrade.

## 3. Scope

- Correct the seven defects listed in the Problem section on the PR 89 branch, in the owning Core modules and their callers.
- Add one regression test per defect that fails on `e8d43c84` and passes after the fix, in the existing Core test suites.
- Keep the generated contract, payload and compatibility records consistent where the change chain of this repository requires it (for example the Copilot payload baseline), with a rationale naming this run.
- Deliver the result as local commits on the PR 89 branch. Pushing and PR updates happen only after a separate explicit owner decision.

## 4. Non-Goals

- No redesign of the revision approval flow, the schema 5 replacement record or the companion UI beyond what the seven corrections need.
- No change to the classic schema 4 preview/apply revision path except where a correction must be shared with it.
- No review or regeneration of the PR's unrelated generated evidence files beyond the required change chain.
- No push, merge, PR comment or release without a separate owner decision.

## 5. Acceptance Signals

- A replacement approval with leading or trailing whitespace around `Approval: <GATE>` is recorded exactly as the ordinary approval path records it.
- Preparing an ordinary presentation for any gate while a candidate is prepared does not make that candidate stale; a real change to the candidate, its effective source or the run revision still does.
- A candidate that differs from the effective document only in line endings or a byte order mark reports no changed lines; real line changes are still listed.
- Every delivered chat page of a candidate ends at a line boundary unless a single line is longer than the page limit, and the joined pages equal the document bytes.
- A renewed Brownfield Review with a different Mode/Slice decision yields a named reason and a concrete next action instead of a silent permanent block.
- A pending run-step journal whose owned output starts with a byte order mark and was written in the earlier format recovers successfully.
- The companion and approval results show the document version number for CRLF and BOM documents.
- The existing Core, MCP and companion tests pass, plus the new regression tests.

## 6. Existing Source Of Truth

- PR 89 diff and the review findings of 2026-12-03 (seven findings, six important, one minor).
- `packages/core/lib/control-state/revision-approval.js`, `run-revision.js`, `presentation-delivery.js`, `run-owned-outputs.js`, `run-presentation.js`, `approval-command.js`, `document-version.js`, `gate-approval-validator.js`, `run-step-transaction.js`.
- The interaction and gate-transition contracts under `plugins/agdf/meta/contracts/` for approval reply rules.
- The Copilot payload baseline and compatibility evidence change chain of this repository.

## 7. Risks And Unknowns

- Finding 5: Brownfield Review and SD must decide whether a changed Mode/Slice decision may continue on the replacement path or must route to an existing revision path; the UR only requires an explained, recoverable outcome.
- Finding 2: SD must decide which presentations stay part of the archived evidence and which are excluded from the staleness digest, without losing pending decision cards from the archive.
- Finding 6: the earlier journal format must be identified exactly so recovery accepts both formats without weakening the owned-output check.
- Core changes may grow the Copilot payload and require a baseline update with rationale.
- The PR branch may move on the remote while this run is open; the fixes must be rebased or merged onto its current head before any push.

## 8. Next Step

Review this UR and approve only with:

`Approval: UR`

After approval, Brownfield Review and the Mode/Slice decision route the correction work. No preview is required.

## AGDF Approval Summary (de; source=en)

- Ziel: Der mit PR 89 eingeführte Freigabeweg für überarbeitete Gate-Dokumente soll so zuverlässig arbeiten wie die normale Gate-Freigabe. Dazu werden die sieben Review-Befunde vom 2026-12-03 behoben.
- Problem: Gültige Freigaben mit Leerraum werden abgelehnt. Eine normale Präsentation macht eine vorbereitete Fassung ungültig. Zeilenenden und BOM erscheinen als Änderungen. Chat-Teile trennen Markdown-Zeilen. Eine geänderte Mode/Slice-Entscheidung blockiert ohne Begründung. Die Wiederherstellung älterer Journale scheitert bei BOM-Dateien. Die Fassungsnummer fehlt bei CRLF- und BOM-Dokumenten.
- Betroffene: Delivery-Verantwortliche, die überarbeitete Dokumente freigeben, Coding-Agenten, die Fassungen vorbereiten und zustellen, Nutzer des Begleiters und Maintainer, die unterbrochene Schritte nach einem Update wiederherstellen.
- Umfang: Die sieben Korrekturen in den zuständigen Core-Modulen auf dem PR-89-Branch, je ein Regressionstest pro Befund und die nötigen Folgeänderungen (zum Beispiel die Copilot-Payload-Baseline). Das Ergebnis sind lokale Commits; Push und PR-Aktualisierung erst nach gesonderter Entscheidung.
- Nicht enthalten: Kein Umbau des Freigabeablaufs oder der Begleiter-Oberfläche, keine Änderung des klassischen Revisionswegs ohne Not, keine Prüfung der übrigen generierten Nachweisdateien, kein Push, Merge oder PR-Kommentar ohne Entscheidung.
- Abnahmesignale: Freigabe mit Leerraum wird angenommen. Eine normale Präsentation lässt den Kandidaten gültig, echte Änderungen machen ihn weiterhin ungültig. Reine Zeilenende- oder BOM-Unterschiede zeigen keine Änderung. Chat-Teile enden an Zeilengrenzen. Eine geänderte Mode/Slice-Entscheidung liefert Grund und nächsten Schritt. Alte Journale mit BOM lassen sich wiederherstellen. Die Fassungsnummer erscheint auch bei CRLF und BOM. Alle bestehenden und neuen Tests laufen durch.
- Quellen: PR-89-Diff, die Review-Befunde und die genannten Core-Module, die Interaktions- und Gate-Verträge sowie die Kette für Payload- und Kompatibilitätsnachweise.
- Risiken: Für Befund 5 muss das Design entscheiden, ob der Ersatzweg einen Moduswechsel erlaubt oder auf einen bestehenden Revisionsweg leitet. Für Befund 2 muss geklärt werden, welche Präsentationen im Archiv bleiben, aber nicht in die Veraltungsprüfung eingehen. Das alte Journalformat muss genau bestimmt werden. Die Payload kann wachsen. Der Remote-Branch kann sich bewegen.
- Nächster Schritt: UR prüfen und mit `Approval: UR` freigeben; danach folgen Brownfield Review und Mode/Slice-Entscheidung.
