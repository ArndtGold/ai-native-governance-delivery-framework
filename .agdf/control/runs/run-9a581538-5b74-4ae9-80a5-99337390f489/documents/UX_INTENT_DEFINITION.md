# UX Intent Definition: Companion gate and refresh recovery

Status: ready
- decision: ready
Based on: approved UR and post-UR routing evidence
Date: 2026-11-19
Owner: Codex

## 1. Routing Evidence

- delivery_context: brownfield
- ui_ux_impact: medium
- ui_ux_impact_reason: The primary status and visible recovery action change.
- ux_intent_definition_required: yes

## 2. Intent And Success

- primary_user_intent: Stay oriented to the Run and its next step even when its live activity or current snapshot cannot be confirmed.
- success_signal: The user can read the gate and next step, recognize an older snapshot, and retry from the view itself.
- primary_decision_or_action: Read the next step, or reload when the available snapshot is stale.

## 3. Working Modes And State

- working_modes: Current Run; last known Run during unsuccessful refresh; no Run available.
- effective_state_by_mode: Canonical gate and step when current; retained gate and step with an explicit last-known label while stale; no fabricated gate if no snapshot exists.
- visible_state_types: Gate, next step, last-known status, retry, and optional activity detail.
- effective_state_authority_by_mode: Cockpit's current or retained bound Run snapshot owns gate and step. Live activity evidence only describes Codex activity.
- primary_state_presentation_owner_by_mode: The Codex Companion Run card and its in-view recovery message.

## 4. Activation, Blockers, Recovery And Transitions

- activation_paths: Existing Companion opening and navigation.
- blockers: Source changes can invalidate reads bound to the older snapshot. Expired sessions may need reopening.
- recovery_paths: Offer an in-view retry for recoverable stale results; provide the existing reopening direction when the session expires.
- relevant_state_transitions: Current to stale, stale to loading, loading to current or stale with retry. Missing live signal does not change the known gate or step.

## 5. Proposed PRD Acceptance Criteria

- proposed_prd_acceptance_criteria: AC-001 Gate then next step at every gate; AC-002 Missing activity signal only in Details; AC-003 Retained gate and step clearly marked with visible retry after a recoverable refresh failure; AC-004 Successful recovery presents the latest confirmed Run and respects revision-bound sources and decisions.

## 6. Decision Evidence

- blocking_reason: None.
- open_product_questions: None needed for product readiness. Technical refresh sequencing is a design concern.
- affected_outputs: Codex Companion Run card and its stale recovery message.
- evidence: Approved UR, user screenshots and explanation, Brownfield Review, and agent inspection of CompanionCard.tsx, feedback.tsx and RefreshControl.tsx.
- missing_evidence: Live browser interaction and recovery proof belong to implementation validation. No preview was requested.
- required_next_step: Draft PRD for the existing structured slice.
