# Brownfield Review: Companion gate and refresh recovery

Gate: Brownfield Review
Type: Brownfield Review
Mode: post_ur_review
Status: done

## Run

- run_id: run-9a581538-5b74-4ae9-80a5-99337390f489
- related_ur: UR.md
- current_gate: Brownfield Review
- reviewer: Codex
- reviewed_at: 2026-11-19

## Objective

Keep the existing Codex Companion visible, foreground the gate and next step across gates, and make recovery from a stale snapshot actionable in the visible view.

## UI / UX Impact Routing

- delivery_context: brownfield
- ui_ux_impact: medium
- ui_ux_impact_reason: The change affects the primary status hierarchy and the recovery action in a stale view.
- ux_intent_definition_required: yes
- ux_intent_definition_result: blocked

## Existing-System View

| Area | Existing owner or artefact | Evidence | Impact |
|---|---|---|---|
| Product semantics | Companion card | packages/control-ui/src/mcp/CompanionCard.tsx branches on activity and stale state | medium |
| Source of truth | Cockpit session | packages/core/lib/control-inspect/cockpit-session.js distinguishes changed source and discards a stale packet | none |
| Runtime path | Cockpit transport | packages/control-ui/src/mcp/transport.ts exposes source_changed | low |
| UI / UX | Companion and feedback | packages/control-ui/src/feedback.tsx tells users to reload, while CompanionCard.tsx puts Neu lesen in a menu | medium |
| Persistence / data | Current snapshot and retained view | Existing reading state represents staleness | none |
| Tests / QA | Control UI and Cockpit reader | Verify visible stale recovery, failure, and gate/activity presentation with existing test entry points | medium |
| Release / operations | Existing Codex plugin surface | Use existing build pipeline | low |

## Architecture Impact

- architecture_relevance: architecture-not-applicable
- architecture_impact: none
- architecture_reason: The existing Companion and read control can present recovery for the existing stale code and call the existing reload handler. Run, approval and document bindings require no contract change.
- architecture_evidence: packages/control-ui/src/mcp/CompanionCard.tsx, packages/control-ui/src/RefreshControl.tsx, packages/core/lib/control-inspect/cockpit-session.js
- architecture_missing_evidence: none
- architecture_next_owner_and_action: Control UI owns the in-view placement and invokes existing reload behavior.

## Reuse And Parallel-Structure Risk

| Finding | Evidence | Risk | Required action |
|---|---|---|---|
| Competing status or reload owner | CompanionCard.tsx; RefreshControl.tsx; feedback.tsx | warn | Reuse gate and reading state plus the existing reload handler. Keep source checks in the session owner. |

## Mode / Slice Decision

- decision: structured_slice
- required_next_gate: PRD
- scope_reason: One bounded user-facing outcome covering both display hierarchy and recovery, with explicit UX intent needed for live versus last-known state.
- evidence: packages/control-ui/src/mcp/CompanionCard.tsx, packages/control-ui/src/feedback.tsx, packages/control-ui/src/RefreshControl.tsx
- transparency_note: Complete UX intent clarification before PRD readiness. Keep the scope in the Codex Companion.

## Structured Depth Evidence

- depth_policy_version: 1
- depth_facts_status: complete
- primary_reason_code: bounded_structured_slice
- decisive_full_depth_triggers: none
- rejected_alternative: verified_change because effective-state hierarchy and recovery behavior warrant explicit UX clarification.
- missing_or_conflicting_facts: none
- depth_evidence_refs: packages/control-ui/src/mcp/CompanionCard.tsx, packages/control-ui/src/RefreshControl.tsx, packages/core/lib/control-inspect/cockpit-session.js

| check_id | result | evidence |
|---|---|---|
| coherent_outcome | pass | The Companion gives gate and step orientation regardless of activity or stale state. |
| authority_boundary | pass | Existing read-only reload keeps source and decision bindings. |
| owner_consumer_coordination | pass | Change is bounded to the existing Codex Companion and shared UI controls used by it. |
| full_depth_impacts_absent | pass | No approval, persistence, migration, or transport contract change is required. |
| migration_propagation_bounded | pass | Existing build processes package the local UI change with no data migration. |
| failure_recovery_local | pass | Existing reload and stale state support bounded recovery in the same view. |
| independently_acceptable | pass | Validate gate hierarchy and changed-source recovery directly in this surface. |

## PRD / SD Open Questions

| Question | Required gate | Impact |
|---|---|---|
| Which read-only states permit immediate refresh and which require explicit reload to preserve source identity? | PRD | warn |

## Context Graph Impact

- context_graph_impact: none
- context_graph_refs: none
- context_graph_required_action: none
- context_graph_gate_effect: none
- context_graph_evidence: The proposed display uses existing canonical read and approval ownership.

## Next Permissible Step

- next_allowed_action: Define the Codex Companion UX intent and continue to PRD.
- forbidden_until_then: Implementation before the required delivery gates.

## Quality Outlook

- quality_outlook: Exercise normal gate presentation, missing activity, source change, recovery failure, and subsequent successful refresh.
