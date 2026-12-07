# Brownfield Review: Resume a Run from the Codex Companion

Gate: Brownfield Review
Type: Brownfield Review
Mode: post_ur_review
Status: done

## Run

- run_id: run-4e2a3b9c-81a9-42e6-8d2f-00cf93c956b3
- related_ur: UR.md
- current_gate: Brownfield Review
- reviewer: Codex
- reviewed_at: 2026-11-19

## Objective

Deliver the approved Codex Companion action and ensure that a running Run or an unconfirmed handoff does not receive a second request across Codex chats.

## UI / UX Impact Routing

- delivery_context: brownfield
- ui_ux_impact: high
- ui_ux_impact_reason: A deliberate click in a read-oriented Companion starts work in the chat. The card also owns visible recovery and navigation when that start cannot proceed.
- ux_intent_definition_required: yes
- ux_intent_definition_result: blocked

## Existing-System View

| Area | Existing owner or artefact | Evidence | Impact |
|---|---|---|---|
| Product semantics | Canonical gate evaluation and bound continuation | packages/core/lib/delivery-continuation/service.js and packages/core/lib/skill-dispatch/service.js use the evaluated next permissible action | high |
| Source of truth | Run state, existing revision and operation binding | packages/core/lib/control-state/run-command-service.js checks revision and original operation results | medium |
| Runtime path | Codex MCP App to host chat | packages/control-ui/src/mcp/handoff-port.ts sends a user message through advertised host capabilities. DecisionEntry.tsx validates fresh binding and publishes context before sending. | high |
| UI / UX | Codable Companion card and accepted conflict mock | packages/control-ui/src/mcp/CompanionCard.tsx already presents phase, next step and observed work. The approved UR contains the exact reference mock. | high |
| Persistence / data | Core mutation claims and Companion activity | packages/core/lib/control-state/control-layout.js preserves uncertain operation claims; packages/core/lib/companion/codex-activity.js observes turns after dispatch against exact bindings | high |
| Tests / QA | Existing Companion SDK host tests and canonical operation tests | packages/control-ui/test/browser/sdk-trace.spec.mjs and packages/core/test/ can validate rendering and typed effects. Native Codex evidence must cover actual chat start and recovery. | high |
| Release / operations | Local packaged Codex integration | Existing build and installer supply the MCP App to Codex. Verify candidate identity and fresh native host behavior. | medium |

## Architecture Impact

- architecture_relevance: relevant
- architecture_impact: high
- architecture_reason: Work admission must be coordinated before host message delivery across independent Companion and ordinary Codex chat paths. An unknown host outcome must preserve the original identity across views. This changes the execution and recovery boundary beyond the Companion component.
- architecture_evidence: packages/core/lib/companion/codex-activity.js, packages/core/lib/control-state/control-layout.js, packages/core/lib/skill-dispatch/service.js, packages/control-ui/src/mcp/DecisionEntry.tsx
- architecture_missing_evidence: Control and Codex integration owners must verify which native facts associate the original handoff with a chat and which facts can settle uncertain delivery.
- architecture_next_owner_and_action: UX defines presentation and recovery requirements. SD must assign one admission owner, bind existing Codex paths to it, and establish the host evidence used to release or retain the original attempt.

## Reuse And Parallel-Structure Risk

| Finding | Evidence | Risk | Required action |
|---|---|---|---|
| problem: The activity indicator observes work after dispatch | codex-activity.js records qualifying PostToolUse and terminal events. Scope includes the displayed revision and gate. | revise | Use activity for presentation. Assign start admission to a shared owner that acts before any chat send. |
| problem: Revision-checked mutations do not reserve an entire turn | run-command-service.js and control-layout.js bind operation claims for product writes | revise | Keep the canonical Run evaluator and reuse its binding and uncertainty conventions in the approved SD. |
| unresolved: Native handoff outcome and chat navigation evidence | handoff-port.ts provides capability checks and DecisionEntry.tsx checks a bound follow-up. Neither establishes the receipt and navigation for this new action. | revise | Codex integration checks native capabilities during SD. Present reachable chat navigation only when supported and preserve uncertainty otherwise. |

## Mode / Slice Decision

- decision: structured_delivery
- required_next_gate: PRD
- scope_reason: architecture_runtime_depth. The same Run needs coordinated start admission across independent Codex chats and durable handling of an unconfirmed handoff before the existing writer runs. Rejected structured_slice because the race and recovery extend beyond local UI state and revision-checked records.
- evidence: Existing-System View, Architecture Impact and Structured Depth Evidence in this review.
- transparency_note: Complete UX intent analysis before PRD. SD resolves owner, binding, native proof and failure recovery after PRD approval.

## Structured Depth Evidence

- depth_policy_version: 1
- depth_facts_status: complete
- primary_reason_code: architecture_runtime_depth
- decisive_full_depth_triggers: Architecture or runtime. Cross-chat execution and recovery must share a pre-send decision and settle the original operation across views.
- rejected_alternative: structured_slice, because one Companion instance cannot prevent a second start from another Codex chat or recover the disposition of the original request.
- missing_or_conflicting_facts: none for the depth decision. Native receipt and navigation capabilities are SD evidence questions.
- depth_evidence_refs: packages/core/lib/companion/codex-activity.js, packages/core/lib/control-state/control-layout.js, packages/core/lib/skill-dispatch/service.js, packages/control-ui/src/mcp/DecisionEntry.tsx

| check_id | result | evidence |
|---|---|---|
| coherent_outcome | pass | One safe, direct continuation action for the selected Run with three observable states. |
| authority_boundary | fail | Runtime work admission must precede message send and coordinate entry points. Human approvals remain with the existing owner. |
| owner_consumer_coordination | fail | Companion and ordinary Codex chat paths share the admission requirement. |
| full_depth_impacts_absent | fail | Two independent chats can race before any canonical Run write unless one admission owner decides the start. |
| migration_propagation_bounded | unknown | SD must establish compatibility and rollback for the state of unresolved handoffs. |
| failure_recovery_local | fail | An unresolved host send has to be preserved and reconciled after the invoking view closes or reconnects. |
| independently_acceptable | pass | The approved UR defines behavior limited to Codex and can be verified with simultaneous clicks and ambiguous delivery. |

## PRD / SD Open Questions

| Question | Required gate | Impact |
|---|---|---|
| Which native facts can establish the lifecycle of a start and its chat, including unknown send outcomes? | SD | revise |
| How do supported Codex entry points use one admission owner without duplicating canonical approval or Run state? | SD | revise |

## Context Graph Impact

- context_graph_impact: link_only
- context_graph_refs: .agdf/control/CONTEXT_GRAPH.md#cg-mcp-dispatch-adapter; .agdf/control/CONTEXT_GRAPH.md#cg-brand-guided-ux
- context_graph_required_action: link
- context_graph_gate_effect: none
- context_graph_evidence: The existing binding and presentation owners guide this routing. Reassess the existing nodes after SD identifies a new owner behavior, if applicable.

## Next Permissible Step

- next_allowed_action: Record UX Intent Definition and draft the bound PRD.
- forbidden_until_then: Implementation before the applicable delivery gates.

## Quality Outlook

- quality_outlook: Prove at most one native start for simultaneous activity and for a pending original handoff. Verify that stale, missing or ambiguous evidence does not send a second request.
