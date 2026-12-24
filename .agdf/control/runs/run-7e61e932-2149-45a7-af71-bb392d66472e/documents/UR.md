# UR: Fix the four review findings on PR #101

Status: draft
Gate: UR
Gate approval: open
Requirements clarification: complete
Preview requirement: none
Date: 2026-12-23
Owner: Repository maintainer

## 1. Problem

On PR #101 at f04be157 an interrupted rollback can block a Run, and archive recovery can remove files whose ownership is unclear. Preparing a revised document after a damaged record can reuse an older version number. A page break in a numbered list can turn the approval summary into code.

## 2. Goal

Recover safely after repeated interruptions and show the correct version and readable approval summary to the person deciding on a revision.

## Affected Users

Maintainers recovering interrupted Runs and people reviewing revised documents in chat.

## 3. Scope

Fix the four findings locally on fix/review-findings-89-96 in the separate PR worktree. Add regression tests for the reported examples and their normal counterparts. Check affected generated outputs and record the local results and limits.

## 4. Non-Goals

No push, merge, GitHub edits, release, installation, or change to approval rules. Keep the existing explicit refusal for inode zero.

## 5. Acceptance Signals

1. After an interruption at archive_owner_witness_linked and a one-time EBUSY while removing the owner temporary file, the next recovery completes and the original operation can run again.
2. A temporary index with contradictory directory or proof identities and an unexplained standalone witness each stop recovery without removing anything. Valid interrupted writes and rollbacks remain recoverable.
3. After showing SD versions 2 and 3, damaging the JSON record for 3 and returning to the content of 2 yields version 4 in both the presentation and the test approval. Repeated presentation of the same current version still works.
4. Across the numbered-list page break, the follow-up heading and approval summary render as headings outside code. The underlying document bytes and page offsets stay unchanged.

## 6. Existing Source Of Truth

[PR #101 review](https://github.com/ArndtGold/ai-native-governance-delivery-framework/pull/101#pullrequestreview-6479605794) and its four inline reproductions. Core owns run-archive-ownership.js, run-presentation.js and presentation-markdown.js under packages/core/lib/control-state. The Core revision tests and the Control UI Markdown renderer tests provide the fixtures.

## 7. Risks And Unknowns

Recovery must distinguish valid interrupted cleanup from conflicting evidence before deleting files. A simulated busy file and local Markdown rendering cannot establish native Windows or chat-host behavior.

## 8. Next Step

Review this scope for local implementation and testing. The exact UR approval is `Approval: UR`.

## AGDF Approval Summary (de; source=en)

- Ziel: Unterbrochene Archivvorgänge sicher fortsetzen und Neufassungen mit der richtigen Nummer und einer lesbaren Freigabezusammenfassung anzeigen.
- Betroffene: Personen, die Runs wiederherstellen oder Dokumente im Chat prüfen.
- Umfang: Die vier Befunde aus MR #101 im separaten Worktree beheben und mit lokalen Regressionstests absichern. Kein Push, Merge oder Release. Die Ablehnung bei Inode 0 bleibt bestehen.
- Erfolg: Nach einmaligem Löschfehler gelingt der nächste Versuch. Bei widersprüchlichen Nachweisen bleibt alles erhalten. Auf SD-Fassung 3 folgt im Fehlerfall 4. Nach dem Seitenumbruch bleiben die Überschriften außerhalb des Codeblocks.
- Quellen und Grenzen: Maßgeblich sind die vier Reviewfälle, der Core und die Markdown-Tests der Control UI. Lokale Tests belegen kein natives Windows- oder Chatverhalten.
- Nächster Schritt: Den Umfang der lokalen Korrektur freigeben.
