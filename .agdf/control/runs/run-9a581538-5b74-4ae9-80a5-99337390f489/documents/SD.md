# SD: Companion gate and refresh recovery

Status: draft
Gate: SD
Gate approval: open
Based on: PRD
Date: 2026-11-19
Owner: AGDF control UI
Traceability contract: criteria-chain-v1
Design Decisions contract: sd-decisions-v1

## 1. Solution Overview

Adjust the Codex Companion card and its existing read feedback. Derive the heading from the selected Run gate and place the existing next-step presentation below it. Show missing activity only inside Details. Give recoverable stale feedback a visible reload action wired to the existing Cockpit reload.

## 2. Ownership And Source Of Truth

CompanionCard.tsx owns Run presentation. App.tsx navigation, state.ts and feedback.tsx own the reading lifecycle and retained snapshot feedback. The Cockpit session owns run and document snapshot validation. The activity observation remains independent of the gate.

## 3. Architecture Decisions

- SDD-001: Use the selected Run snapshot for gate and step and existing current and stale state for their labels; rationale: Run state remains available separately from the activity signal; consequence: a retained snapshot must explicitly label its gate and step as last known.
- SDD-002: Offer a deliberate in-view retry via the existing reload callback and eligibility checks after recoverable stale feedback; rationale: it reacquires the selected route through existing read validation and makes recovery available at the failure; consequence: the last known snapshot remains until a fresh result is confirmed and expired sessions use reopen guidance.

## 4. Integration Points

Update the Codex Companion branch in CompanionCard.tsx and CompactCockpit.tsx. Reuse ReadingFeedback and reload eligibility from RefreshControl.tsx where appropriate. App.tsx already supplies onReload through navigate(reloadRoute, true). Retain the existing menu reload. Use the current render and reading-state test entry points.

## 5. Constraints And Compatibility

Preserve existing Run selection, decision and document bindings, activity signal collection and the Claude Code projection. A refresh reads the authoritative snapshot again. A failed retry never upgrades retained data to current. A view without a retained Run shows existing empty or error feedback. Keep the retry keyboard accessible and disable it while loading.

## 6. Test And Evidence Strategy

Exercise the gate hierarchy across all gate labels and a missing activity signal with Details collapsed and expanded. Run a changed-source scenario with retained state, a failed retry and a successful retry that updates the Run and clears stale feedback. Check expiration and revision mismatch guards using existing Cockpit tests. Run affected Control UI tests and type checks before QA, plus a Codex host render if available to verify the visible action in the narrow view. Record any host verification gap.

## 7. Acceptance Traceability

| criterion_id | design_response | source_of_truth | design_decision_ids | compatibility_risk |
|---|---|---|---|---|
| AC-001 | Project the gate from the current snapshot and put the existing step directly below it | CompanionCard.tsx and confirmed Run snapshot | SDD-001 | Cover all gate labels and fallbacks |
| AC-002 | Render missing activity copy within Companion Details | CompanionCard.tsx and existing activity observation | SDD-001 | Check collapsed and expanded Details |
| AC-003 | Label retained data and expose a retry next to recoverable feedback | CompactCockpit.tsx, feedback.tsx and RefreshControl.tsx eligibility | SDD-001, SDD-002 | Keep expiry distinct from recoverable stale state |
| AC-004 | Use existing full reload to replace retained data only after success | App.tsx navigation, reading reducer and Cockpit session | SDD-002 | Recheck revision-bound guards |

## 8. Risks And Open Questions

Check that the reload action remains visible at narrow widths and that persistent stale feedback retains keyboard recovery. Confirm exact test fixture and commands in TP.

## Design Decisions

| Decision | Timing | Status | Resolution | Owner |
|---|---|---|---|---|
| Gate and activity semantics | before_sd | resolved | Read gate and step from the selected snapshot. Missing activity is informational and confined to Details. | AGDF control UI |
| Recovery sequencing | before_sd | resolved | After a recoverable stale read expose deliberate retry using the existing reload. Update only when a new snapshot is confirmed. An expired session retains reopen guidance. | AGDF control UI |
| Scenario fixtures and commands | later_tp | open | Select the existing UI and session regression entry points during task planning. | AGDF control UI |

## 9. Next Step

Review this solution design and approve with `Approval: SD`.

## AGDF Approval Summary (de; source=en)

- Der Begleiter übernimmt Gate und nächsten Schritt aus dem gelesenen Run-Stand. Ob Codex gerade arbeitet, bleibt eine eigene Information in den Details, wenn das Signal fehlt.
- Bei einer behebbaren Aktualisierungsstörung steht „Neu laden“ direkt an der Meldung und nutzt den bestehenden Leseweg. Bis ein neuer Stand bestätigt ist, bleiben Gate und Schritt als zuletzt bekannt gekennzeichnet. Bei abgelaufener Sitzung bleibt der Hinweis zum erneuten Öffnen sichtbar.
- Die Prüfung deckt alle Gate-Bezeichnungen, fehlende Aktivität, fehlgeschlagene und erfolgreiche Wiederholung sowie revisionsgebundene Quellen und Entscheidungen ab.
