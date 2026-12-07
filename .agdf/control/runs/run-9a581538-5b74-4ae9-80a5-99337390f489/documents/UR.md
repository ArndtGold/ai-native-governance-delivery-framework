# UR: Companion shows the current gate and next step

Status: draft
Gate: UR
Gate approval: open
Requirements clarification: complete
Preview requirement: none
Date: 2026-11-19
Owner: AGDF

## 1. Problem

The Codex Companion gives prominence to an unknown agent activity signal even though it knows the Run's gate and next step. When Run sources change while the Companion is open, it can show a refresh failure and continue displaying an older snapshot without an actionable recovery control in the visible view.

## 2. Goal

Keep the Companion visible and useful through missing activity signals and changes to Run data. Make the gate and next step the primary orientation.

## Affected Users

People viewing an AGDF Run in the Codex Companion.

## 3. Scope

Across every gate, show the current gate at the top and the next step below it. If the Codex activity signal is missing, explain in Details only that it is unclear whether Codex is currently working on the Run. Handle changed source data in the open Companion and provide a clear way to recover to a current view if refresh cannot complete. While an older snapshot is displayed, clearly identify its gate and step as last known.

## 4. Non-Goals

Changes to gate sequencing, approval rules or activity collection.

## 5. Acceptance Signals

- The Companion remains visible when the activity signal is missing. At CD+Tests and all other gates, the gate and next step remain prominent and the missing activity signal is explained only in Details.
- When Run data changes with the Companion open, the user can get back to the latest gate and next step from the Companion. If the latest state cannot be loaded, the user sees the last known state and a usable retry action.
- Recovery preserves the boundaries of any source or approval that is tied to a specific revision.

## 6. Existing Source Of Truth

Codex AGDF Companion card and Cockpit refresh handling, canonical Run state, and request conversation with the two screenshots.

## 7. Risks And Unknowns

Inspect refresh transitions to determine when new Run data can be adopted automatically and when a deliberate reload is required.

## 8. Next Step

Review this UR and approve only with:

`Approval: UR`

## AGDF Approval Summary (de; source=en)

- Ziel: Der Codex-Begleiter gibt jederzeit Orientierung zum Gate und nächsten Schritt und hilft bei geänderten Quelldaten zurück zum aktuellen Stand.

- Der Begleiter bleibt sichtbar. Für jedes Gate stehen das Gate oben und der nächste Schritt darunter.
- Fehlt das Live-Signal, steht nur in den Details, dass unklar ist, ob Codex gerade an diesem Run arbeitet.
- Ändern sich Quelldaten, soll die offene Ansicht wieder zum aktuellen Stand gelangen können. Bis dahin sind Gate und Schritt als letzter bekannter Stand gekennzeichnet. Wenn die Aktualisierung scheitert, bietet die Ansicht eine nutzbare Wiederholung an.
- Revisionsgebundene Quellen und Freigaben behalten ihre Bindung.
