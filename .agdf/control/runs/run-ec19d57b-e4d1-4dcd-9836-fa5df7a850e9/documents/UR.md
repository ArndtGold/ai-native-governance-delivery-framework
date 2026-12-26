# UR: Keep a shown revision number reserved when its stored files are lost

Status: draft
Gate: UR
Gate approval: open
Requirements clarification: complete
Preview requirement: none
Date: 2026-12-25
Owner: AGDF maintainers

## 1. Problem

When an approved document is revised, each proposed version is shown with its own number. If the stored record of a shown version is damaged, its number is recovered only from the document snapshot beside it. If that snapshot is also lost, or if the record file itself is missing, the number is given out again for different content.

This was reproduced on 2b30cc57 with a disposable Run. Content A was shown as version 2 and content B as version 3. After B's record was deleted, or after its record and snapshot were damaged, new content C was also shown as version 3. The synthetic approval was accepted, the receipt stated version 3 and the seal was valid. Nothing reported the conflict. Returning to content A showed version 2 again instead of a new number.

## 2. Goal

A version number that was given to a prepared revision is not given to other content later, as long as any stored file still identifies that revision. Display, repeated presentation and approval receipt keep naming the same number.

## Affected Users

People who review and approve revised UR, PRD, SD or TP documents, and maintainers who later compare approval receipts with what was shown.

## 3. Scope

- The allocation of the next document version for revision proposals in `packages/core/lib/control-state/run-presentation.js`.
- Recognize a lost revision from its remaining files: a missing record with an intact snapshot, a missing or damaged record with a missing or unreadable snapshot.
- If the exact number can be read, reserve it. If it cannot, skip as many numbers as revisions with an unknown number could have used. A skipped number is acceptable, a reused number is not.
- Regression tests for the reproduced loss cases, for new content and for the return to earlier content, including display, repeat, saved receipt and seal.
- The correction is made on the branch codex/quality-0.34.0 of PR #104, in this separate Run.

## 4. Non-Goals

- No repair, restoration or removal of damaged files.
- No recovery when every stored file of a revision has been deleted. Nothing then identifies it.
- No change to approvals, receipts, the seal, stored formats or existing Runs.
- No change to the skill, contracts or evidence of run-6bfe6b00-a185-4d8f-9dc7-9da5a2f5dd25.
- No merge, release or version change.

## 5. Acceptance Signals

- After version 3 was shown and its record was deleted, or its record and snapshot were lost or emptied, new content and the return to version 2 content both receive version 4.
- Presenting that content again keeps version 4. The saved receipt also states 4 and the seal is valid.
- Later versions continue with 5. One loss does not cause a further gap at every following version.
- Lost files of one document do not change the numbers of another document.
- Undamaged Runs and all existing damage cases keep their present numbers.

## 6. Existing Source Of Truth

- `packages/core/lib/control-state/run-presentation.js` owns the allocation, `revision-presentation.js` owns the heading and the proposal capsule.
- `packages/core/test/revision-candidate-test.js` holds the existing cases, including `returning to older content after a damaged record keeps the higher number reserved`.
- SD of run-ba8f2abe-3824-4feb-8c9d-7b03d8dadd18: damaged records are skipped while their version number stays reserved.
- The correction from PR #101 in run-7e61e932-2149-45a7-af71-bb392d66472e covers a damaged record with an intact snapshot only.

## 7. Risks And Unknowns

- An interrupted preparation can leave files of a version that was never shown. Its number is then also skipped. This is harmless and cannot be told apart safely from a loss.
- With an unknown number the rule must be conservative without growing gaps over time. Brownfield Review must confirm this against the existing sequence rule.
- The change affects what a decision is bound to, so it is critical. It needs an independent verification before a positive Code Review.
- PR #104 changes its head. Its CI and the affected conclusions must be checked again, and its description must mention this correction.

## 8. Next Step

Review this UR and approve only with:

`Approval: UR`

## AGDF Approval Summary (de; source=en)

- Ziel: Eine einmal vergebene Versionsnummer wird nie für anderen Inhalt wiederverwendet, solange noch eine gespeicherte Datei dieser Fassung vorhanden ist.
- Problem: Fehlt der Datensatz einer gezeigten Fassung oder sind Datensatz und Snapshot beschädigt, erhält neuer Inhalt dieselbe Nummer. Freigabe, Beleg und Siegel melden den Konflikt nicht.
- Betroffene: Personen, die überarbeitete Dokumente freigeben, und Maintainer, die Belege später nachvollziehen.
- Umfang: Die Nummernvergabe in `run-presentation.js` erkennt verlorene Fassungen an ihren übrigen Dateien. Ist die Nummer lesbar, bleibt sie reserviert. Ist sie unbekannt, wird vorsichtshalber eine Nummer übersprungen. Dazu kommen Regressionstests. Umsetzung im Branch `codex/quality-0.34.0` von MR #104.
- Nicht enthalten: Reparatur beschädigter Dateien, der Fall, dass alle Dateien einer Fassung gelöscht sind, Änderungen an Belegen, Siegel oder bestehenden Runs sowie Merge und Release.
- Erfolg: Nach verlorener Version 3 erhalten neuer Inhalt und die Rückkehr zu Version 2 die Nummer 4. Wiederholung und Beleg nennen ebenfalls 4, danach folgt 5. Andere Dokumente und unbeschädigte Runs behalten ihre Nummern.
- Maßgebliche Quellen: `run-presentation.js`, `revision-presentation.js`, `revision-candidate-test.js` und das SD von `run-ba8f2abe`.
- Risiken: Auch eine abgebrochene, nie gezeigte Fassung kann eine Nummer überspringen. Die Änderung ist kritisch und braucht eine unabhängige Prüfung. Der Stand von MR #104 ändert sich, CI und Beschreibung müssen danach neu geprüft werden.
- Nächster Schritt: Nach der Freigabe folgen Brownfield Review und die Wahl des Lieferwegs.
