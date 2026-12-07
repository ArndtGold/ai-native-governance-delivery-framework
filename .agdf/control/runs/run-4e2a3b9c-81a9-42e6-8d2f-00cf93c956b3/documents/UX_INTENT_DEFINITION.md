# UX Intent Definition: Resume a Run from the Codex Companion

Status: ready
- decision: ready
Based on: approved UR and post-UR routing evidence
Date: 2026-11-19
Owner: AGDF UX

## 1. Routing Evidence

- delivery_context: brownfield
- ui_ux_impact: high
- ui_ux_impact_reason: The Companion can directly start a Codex turn and must explain coordination across chats and recovery of the original request.
- ux_intent_definition_required: yes

## 2. Intent And Success

- primary_user_intent: Resume the selected Run from the visible next step without writing a chat prompt or repeating work already in progress.
- success_signal: The user sees one action appropriate to the state and can distinguish ready, running, pending confirmation, and waiting for their decision.
- primary_decision_or_action: Click Run fortsetzen once when ready. While work is in progress, open its existing chat where available. While the original handoff is unresolved, see that it is being checked.

## 3. Working Modes And State

- working_modes: Ready for agent work, running in Codex, original handoff unconfirmed, waiting for a human decision, or stale or unavailable.
- effective_state_by_mode: Ready admits one start for the selected Run. Running refers to work already admitted. Unconfirmed retains the original attempt until a known outcome. A human decision requires the existing review action. Stale or unavailable requires a fresh view before a successor action.
- visible_state_types: Run fortsetzen beneath the next step, an in-progress sentence with Zum laufenden Chat when reachable, Die Bestätigung von Codex steht noch aus with the original handoff being checked, Freigabe prüfen for the existing decision, or a reload or reopening direction.
- effective_state_authority_by_mode: Fresh AGDF evaluation owns next step and decision. Valid evidence for the selected Run and original handoff governs readiness, in-progress work and uncertainty. A missing activity indicator alone cannot establish that the Run is free.
- primary_state_presentation_owner_by_mode: The Codex Companion owns local status and actions. The current or receiving Codex chat owns the work conversation and applicable approval presentation.

## 4. Activation, Blockers, Recovery And Transitions

- activation_paths: A deliberate click within the selected Run card requests continuation. Navigation to an existing chat only opens that conversation.
- blockers: Existing work, unresolved confirmation, changed Run state, unavailable chat capability, or a human decision.
- recovery_paths: Recheck the original handoff and update its status when confirmed. If it definitively failed to start, show a deliberate retry only after rechecking the current Run. Refresh stale state before enabling an action. When a running chat is unavailable, show the in-progress sentence. For a decision, show the existing review path.
- relevant_state_transitions: Ready to preparing and pending; pending to running on confirmed work, or ready after confirmed non-start and fresh eligibility. Running to the next permitted action only when the existing work settles. Simultaneous triggers converge on the same existing work or handoff. Changed revision or next step leads to a refreshed card rather than silently treating another operation as the original click.

## 5. Proposed PRD Acceptance Criteria

- proposed_prd_acceptance_criteria: AC-001 direct selected-Run start; AC-002 running work with optional existing chat navigation; AC-003 unresolved handoff with original-attempt recovery and zero new requests; AC-004 competing starts converge with at most one accepted request; AC-005 current decision and stale-state behavior.

## 6. Decision Evidence

- blocking_reason: None for PRD drafting.
- open_product_questions: None for the accepted intent. Host proof of the original attempt and reachability of the owning chat belong to SD.
- affected_outputs: Codex Companion action, status and recovery, Codex chat continuation and existing gate decision presentation.
- evidence: Approved UR and post-UR Brownfield Review. The user requested an interactive mock, then supplied an implementation instruction adopting it with direct Codex start and strict duplicate prevention. Source fragment SHA-256 25d3bebea8f7c64e1d15d6da9cb902e1f2609f4fbb14b06aad099f5f0da8ce19. Retained preview .agdf/control/runs/run-4e2a3b9c-81a9-42e6-8d2f-00cf93c956b3/evidence/previews/run-fortsetzen-v1/index.html SHA-256 1bfde04999f82850bd568f0f4350b00b2c152923d662a8c826b07d67d34b8d43. Agent reopened at 360 pixels with network requests blocked and exercised current ready, running and unconfirmed interactions. Running opens only the illustrative existing chat, pending exposes no start control, and ready shows the proposed chat handoff. This observation covers interaction design, not live host delivery. The AGDF maintainer owns .agdf/control/BRAND.md registered in SOT_REGISTRY.md as project-wide design intent, SHA-256 960aeb2f12e3e17fea2fb8309045c76fb7b4c6d037f6cd62d59ecbbcf204d6f9. Permitted next action maps to AC-001 and AC-005: locate and use the action on the selected Run, and see the actual next valid step. Calm information hierarchy maps to AC-002: the running reason and optional chat navigation replace the start button, verified in visible states. Visible uncertainty maps to AC-003 and AC-004: confirmation stays visibly pending across views and issues no new requests, verified through response and invocation evidence under parallel and ambiguous delivery.
- missing_evidence: Native delivery, receipt recovery, paired chats and verified chat navigation are future implementation evidence.
- required_next_step: Draft the PRD and map the above observable requirements to stable criteria. Keep host proof and ownership in SD.
