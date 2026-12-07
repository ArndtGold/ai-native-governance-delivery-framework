# UR: Resume a Run from the Codex Companion without duplicate work

Status: draft
Gate: UR
Gate approval: open
Requirements clarification: complete
Preview requirement: none
Date: 2026-11-19
Owner: AGDF

## 1. Problem

The Codex Companion explains the next step of an open Run, but a person still has to compose a chat message to advance it. During an active turn or an unconfirmed handoff, issuing another request can duplicate work on the same Run.

## 2. Goal

A deliberate click on “Run fortsetzen” starts Codex directly for the Run shown in the Companion. At most one start is admitted for the same Run while it is already being worked on or its earlier handoff is unresolved.

## Affected Users

People who use the AGDF Companion in Codex to follow or resume open Runs, including across multiple chats.

## 3. Scope

Use the confirmed interactive mock as the product reference. In the ready state, show “Run fortsetzen” under the next step. One deliberate click hands the selected project and Run to Codex so it can resolve and perform the current permissible step directly in the chat. A Run awaiting the user's decision leads to the existing presentation for review.

For a Run already in progress, explain that Codex is working on it and offer “Zum laufenden Chat” where that chat can be identified and opened. While delivery to Codex is unconfirmed, show “Die Bestätigung von Codex steht noch aus.” and keep checking the original handoff. Both states prevent a second request. Use a fresh check when the user acts, so concurrent clicks from separate Companion views for the same project and Run cannot each trigger work. If the current step changed before the click could be fulfilled, show the refreshed state and its valid action.

## 4. Non-Goals

Cross-host rollout, background scheduling, and changes to approval authority are outside this slice. A person gives any required approval through the established approval flow.

## 5. Acceptance Signals

- Clicking “Run fortsetzen” once on a ready Run starts one Codex turn for the selected Run without the user typing a prompt.
- If the same Run already has active work in a Codex chat, the Companion shows the running state from the mock, offers the existing chat where available, and sends zero new work requests.
- While confirmation is outstanding, the Companion shows that it is checking the original handoff, including when the user revisits the view. It sends zero additional requests.
- A rapid double click or simultaneous clicks in separate chats result in at most one accepted start for the same project and Run. The other view shows the resulting status.
- If the Run waits for a human decision, the user sees the applicable decision and can review it through the established flow.

## 6. Existing Source Of Truth

The interactive mock confirmed in the request is `/Users/arndtgold/.codex/visualizations/2026/11/19/01a1f33f-6f91-7161-b3ef-fc95a56a6be1/agdf-run-fortsetzen.html`, SHA-256 `25d3bebea8f7c64e1d15d6da9cb902e1f2609f4fbb14b06aad099f5f0da8ce19`. It demonstrates ready, running, and unconfirmed handoff states. AGDF's current Run state determines the next permissible step. The Companion and Codex chat integration already own Run presentation and chat messaging.

## 7. Risks And Unknowns

Verify in Brownfield Review how the shared start decision sees active work started in a different Codex chat, how it resolves an unconfirmed delivery, and what confirmed information Codex exposes for opening the active chat. Treat those as integration and recovery questions. The user-facing behavior follows the confirmed mock.

## 8. Next Step

Review these requirements and approve with `Approval: UR`.

## AGDF Approval Summary (de; source=en)

- Ziel: Ein Klick auf „Run fortsetzen“ im Begleiter startet Codex direkt für den angezeigten Run. Der nächste zulässige Schritt wird aus dem aktuellen Run-Stand ermittelt.
- Läuft der Run bereits, zeigt der Begleiter den laufenden Code-Review beziehungsweise die aktuelle Arbeit an und bietet den laufenden Chat an, wenn er erreichbar ist. Es wird kein zweiter Auftrag ausgelöst.
- Solange die Bestätigung von Codex aussteht, prüft der Begleiter die ursprüngliche Übergabe. Auch mehrere Klicks oder Klicks aus verschiedenen Chats dürfen für denselben Run nur einen Start auslösen.
- Steht eine Freigabe an, zeigt Codex die offene Entscheidung zur Prüfung.
