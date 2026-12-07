# UR: Show the proposed wording in the revision comparison

Status: draft
Gate: UR
Gate approval: open
Requirements clarification: complete
Preview requirement: none
Date: 2026-12-02
Owner: AGDF project requester

## 1. Problem

In the Codex CLI test, the proposed PRD's full text included a new promise about cleaning a title twice. In the Changes section, the reviewer saw the old wording and a range for the proposed lines, followed immediately by the effects of approval. To identify the new promise, the reviewer had to search the full draft.

## 2. Goal

A reviewer can read the exact old and proposed wording in the comparison itself and understand which documents require another review upon approval.

## Affected Users

People deciding on a revised PRD in the AGDF approval conversation.

## 3. Scope

Correct the AGDF source that produces the revision presentation. Verify the resulting user-facing output in the test copy using PRD 1 and PRD 2 from the completed CLI test. Retain the full proposed document, the effects of approval and the existing user decision.

## 4. Non-Goals

Changes to the product studied in the test, the productive delivery run, past approval records, or unrelated CLI startup and closeout behavior are outside this correction.

## 5. Acceptance Signals

The Changes section for the recorded example shows the former requirement and its proposed replacement. The replacement explicitly specifies identical output on the second call and the test for exact equality. Its text matches the corresponding PRD lines, including spaces in the example. Additions and deletions represent the side containing actual text. The effects still identify SD and TP. A regression test detects a proposal shown with line numbers alone.

## 6. Existing Source Of Truth

The stored PRD versions and their direct diff define the expected wording. The saved CLI presentation documents the failure. The common revision presentation is assembled in packages/core/lib/control-state/revision-presentation.js.

## 7. Risks And Unknowns

Whitespace inside the example is meaningful. Longer changed passages may cross presentation parts. Verification should check the part boundary when relevant and preserve the decision at the end of the presentation.

## 8. Next Step

Review this need. The gate reply is `Approval: UR`.

## AGDF Approval Summary (de; source=en)

- Ziel: Vor der Freigabe kannst du den bisherigen und den vorgeschlagenen Wortlaut direkt unter „Änderungen“ lesen.
- Im CLI-Test fehlten unter „Vorschlag“ beide neuen Zeilen. Die Korrektur erfolgt im AGDF-Quellcode. Geprüft wird sie an PRD 1 und PRD 2 der Testkopie.
- Der Vergleich muss sowohl die neue Zusage zur zweiten Titelbereinigung als auch den verlangten Gleichheitstest wörtlich zeigen. Die Leerzeichen im Beispiel sind Teil der Anforderung. Die Folgen für SD und TP bleiben sichtbar.
- Die gespeicherten PRD-Fassungen liefern den Solltext. Der produktive Run und seine Entscheidungen liegen außerhalb dieser Korrektur. Mit der UR-Freigabe kann die Bearbeitung im eigenen Fehlerfall weitergehen.
