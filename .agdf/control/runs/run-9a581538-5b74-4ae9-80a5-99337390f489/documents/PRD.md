# PRD: Companion gate and refresh recovery

Status: draft
Gate: PRD
Gate approval: open
Based on: UR
Date: 2026-11-19
Owner: AGDF
Traceability contract: criteria-chain-v1

## 1. Product Scope

The Codex Companion stays visible and leads with the current gate and next step for every gate. Missing Codex activity is explained in Details. If change to the Run data leaves the view stale, the user can retry from the visible view.

## 2. UX Intent And Success

- ui_ux_impact: medium
- ux_intent_definition: UX_INTENT_DEFINITION.md, ready
- primary_user_intent: Know where the Run stands, what comes next and how to recover a stale view.
- success_signal: Gate and step are readable with or without live activity. Stale results identify the last-known state and provide usable recovery.
- primary_decision_or_action: Read the next step, or refresh using the visible action when recovery is needed.

## 3. Working Modes And Effective State

| working_mode | effective_state | visible_state_types | effective_state_authority | primary_state_presentation_owner |
|---|---|---|---|---|
| Current Run | Current gate and next step | Gate, step, optional activity details | Confirmed Run snapshot for gate and step, activity signal for agent activity | Codex Companion card |
| Last-known Run | Last confirmed gate and step | Last-known label, retry or reopening guidance | Retained Run snapshot | Codex Companion card and recovery message |
| No Run available | No gate or next step available | Existing empty or read-error state | Cockpit read result | Codex Companion view |

## 4. Activation, Blockers, Recovery And Transitions

- activation_and_deactivation: Keep existing open, navigation and close behavior.
- blockers_and_visible_next_actions: On changed sources, present the last known data until confirmed refresh. Show retry for a recoverable failure and reopening guidance if the session expires.
- recovery_paths: Provide a visible retry beside recoverable stale feedback, including when automatic refresh cannot complete.
- relevant_state_transitions: Current to stale on failed refresh after source change; stale to loading on retry; then current on success or last known on failure. Missing activity leaves the gate and next step in place.

## 5. Acceptance Criteria

- criterion_id: AC-001
  - working_mode: Current Run
  - source_state: A current snapshot exists
  - trigger_action: Open or navigate to a Run at any gate
  - expected_effective_state: The gate and next step match the current Run
  - visible_feedback: The gate appears at the top and the next step immediately below
  - blocker_failure_behavior: The view remains visible when activity is missing
  - recovery_next_action: Use Details for activity uncertainty
  - observable_success: The hierarchy is consistent across gates
  - required_evidence: Rendered coverage across all gate labels

- criterion_id: AC-002
  - working_mode: Current Run without activity
  - source_state: The activity signal is unavailable
  - trigger_action: View the Run and expand Details
  - expected_effective_state: The current gate and step remain readable
  - visible_feedback: Only Details says it is unclear whether Codex is currently working on the Run
  - blocker_failure_behavior: Missing activity does not change the primary status
  - recovery_next_action: Expand Details if more context is needed
  - observable_success: No unknown-activity headline appears
  - required_evidence: Rendered comparison before and after expanding Details

- criterion_id: AC-003
  - working_mode: Last-known Run
  - source_state: A current snapshot was previously available
  - trigger_action: Source data changes and refresh cannot complete
  - expected_effective_state: Retain the last confirmed gate and step until current data is confirmed
  - visible_feedback: Clearly mark both as last known and show a retry beside the recovery message
  - blocker_failure_behavior: A repeated failure retains the last-known view; an expired session gives reopening guidance
  - recovery_next_action: Retry from the visible view without opening the menu
  - observable_success: The user can attempt recovery at the point of failure
  - required_evidence: UI scenario covering source change, transient failure, and expired session

- criterion_id: AC-004
  - working_mode: Recovery
  - source_state: A last-known snapshot is displayed
  - trigger_action: Reload succeeds with a current snapshot
  - expected_effective_state: Display the new confirmed gate and next step
  - visible_feedback: Clear stale feedback after confirmation
  - blocker_failure_behavior: Retain revision checks for sources and approval actions
  - recovery_next_action: Use existing read-only recovery
  - observable_success: The updated view matches the confirmed Run and stale revision-bound operations remain guarded
  - required_evidence: Changed-revision recovery and binding regression checks

## 6. Non-Goals

Changes to gate sequencing, approval rules, activity collection, or the Claude Code Companion.

## 7. Users And Roles

Codex users viewing AGDF Runs. The user decides PRD acceptance and existing gate approvals.

## 8. Constraints

Preserve revision-bound sources and approval checks. Use the existing read-only Companion lifecycle.

## 9. Evidence Requirements

Render the current, missing-activity, stale, recovery and expired states. Demonstrate a source revision change with a successful retry and a repeated failure. Check representative revision-bound reads and decisions.

## 10. Risks And Open Questions

Choose read-only refresh sequencing during SD and validate it with a changed revision and repeated failure. Existing menu reload is source evidence. The new recovery interaction has no runtime proof yet.

## Approval Decisions

| Decision | Timing | Status | Resolution | Owner |
|---|---|---|---|---|
| Primary view and recovery | before_prd | resolved | Keep the Companion visible, prioritize gate and next step, show missing signal only in Details, and provide retry directly beside recoverable stale feedback. | AGDF |
| Refresh sequencing | later_sd | open | Design the safe refresh and retry path using existing read-only revision semantics. | AGDF control UI |

## 11. Next Step

Review this PRD and approve with `Approval: PRD`.

## AGDF Approval Summary (de; source=en)

- Ziel: Der Codex-Begleiter zeigt Gate und nächsten Schritt und bietet bei einer fehlgeschlagenen Aktualisierung einen direkten Weg zum aktuellen Stand.
- Umfang: Alle Gates im Codex-Begleiter, einschließlich fehlendem Live-Signal und geänderten Quelldaten.
- Entscheidungen: Bei einem veralteten Stand sind Gate und Schritt als zuletzt bekannt gekennzeichnet. Eine wiederholbare Aktualisierung ist direkt bei der Meldung erreichbar. Die technische Abfolge wird im Lösungsentwurf festgelegt.
- AC-001: Oben steht das aktuelle Gate, darunter der nächste Schritt. Der Begleiter bleibt sichtbar.
- AC-002: Dass Codex’ aktuelle Arbeit unklar ist, steht bei fehlendem Signal ausschließlich in den Details.
- AC-003: Nach einem behebbaren Aktualisierungsfehler bleiben Gate und Schritt als letzter bekannter Stand sichtbar. Direkt bei der Meldung gibt es eine Aktion zum erneuten Laden. Bei abgelaufener Sitzung erklärt die Ansicht, wie sie neu geöffnet werden kann.
- AC-004: Nach erfolgreichem Laden zeigt der Begleiter den aktuellen Stand. Revisionsgebundene Quellen und Entscheidungen behalten ihre Bindung.
