# Brownfield Review: Fix PR 89 CI package inventory and MCP definition budgets

Gate: Brownfield Review
Type: Brownfield Review
Mode: `post_ur_review`
Status: `done`

## Run

- run_id: run-d0c6797b-632e-48f6-b050-b57434a5524f
- related_ur: .agdf/control/runs/run-d0c6797b-632e-48f6-b050-b57434a5524f/documents/UR.md
- current_gate: Brownfield Review
- reviewer: coding agent (Claude Code), local reproduction on PR 89 head d9ef2b2b and CI logs of runs 47059512216 and 47290979665
- reviewed_at: 2026-12-04

## Objective

Size and route three CI corrections on PR 89: the companion module inventory in the package contents test and two MCP definition size budgets that PR 89 exceeded.

## UI / UX Impact Routing

- delivery_context: `brownfield`
- ui_ux_impact: `none`
- ui_ux_impact_reason: Test expectations and size budgets only; no user-facing capability, state or feedback changes.
- ux_intent_definition_required: `no`
- ux_intent_definition_result: `not_applicable`

## Existing-System View

| Area | Existing owner or artefact | Evidence | Impact |
|---|---|---|---|
| Product semantics | none | No behaviour changes | `none` |
| Source of truth | Package projection in `scripts/core-projection.mjs`; budget constants in `packages/core/lib/control-state/run-command-schema.js` (`RUN_COMMAND_LIMITS`) | `core-projection.mjs:55` excludes `companion/codex-chat-delivery.js` and `companion/activity.js` from the core profile; the generated profiles match that rule | `low` |
| Runtime path | Runtime aggregate guards in `packages/cli/lib/mcp-protocol-runtime.js:246` and `mcp-decision-protocol.js:30` read the same constant | Raw groups 26384 bytes, with decision definitions 28627 bytes, both within the current and the new limit; raising the limit only relaxes these guards by 2 KiB | `low` |
| UI / UX | none | none | `none` |
| Persistence / data | none | none | `none` |
| Tests / QA | `packages/cli/scripts/package-contents-test.js:100-110`, `packages/mcp-server/test/prepared-call-transport.test.js:58`, `run-command.test.js:178`, `packages/core/test/run-command-contract-test.js:47`, `decision-action-test.js:30` | Local reproduction: published 30595 > 28672, raw 26384 > 24576; CI logs show the package inventory diff | `low` |
| Release / operations | Copilot payload baseline, compatibility evidence | The constant change keeps byte length (28672 and 30720 have five digits) but changes the source snapshot, so compatibility evidence needs re-recording | `low` |

## Architecture Impact

- architecture_relevance: `architecture-not-applicable`
- architecture_impact: `none`
- architecture_reason: The test inventory follows the existing projection rule, and the budget change adjusts one numeric constant and one test threshold. No module boundary, interface, record format or host contract changes.
- architecture_evidence: `scripts/core-projection.mjs`, `run-command-schema.js`, the runtime guard call sites listed above.
- architecture_missing_evidence: `none`
- architecture_next_owner_and_action: Core and CLI maintainers apply the edits in place; Code Review checks that no definition text changes.

## Reuse And Parallel-Structure Risk

| Finding | Evidence | Risk | Required action |
|---|---|---|---|
| trade-off: raise the definition budgets instead of shortening definitions | Growth comes from candidate presentation and revision review schemas that PR 89 needs; `main` was already 34 bytes below the aggregate limit | `warn` | Raise by exactly one 2 KiB step, document the reason next to the constant, leave per-group limits unchanged |

### Retained Debt Detail (only when applicable)

- finding: trade-off: raise the definition budgets instead of shortening definitions
- rationale: Shortening the definitions would change tool descriptions and schemas that ergonomics evaluations and hosts rely on; the owner approved the budget increase in the UR.
- accountable_owner: repository owner (PR 89)
- mitigation: The remaining margin (125 bytes published, 240 bytes raw) makes any further growth fail loudly and require a new decision.
- review_date_or_exit_condition: next change that adds MCP command definition text

## Mode / Slice Decision

- decision: `quick_task`
- required_next_gate: `none`
- scope_reason: Compact Delivery: three narrow CI corrections (one test inventory, one budget constant, one test threshold) approved in the UR, without new product semantics and without architecture, persistence or contract expansion.
- evidence: .agdf/control/runs/run-d0c6797b-632e-48f6-b050-b57434a5524f/documents/BROWNFIELD_REVIEW.md
- transparency_note: The budget increase is a deliberate, owner-approved trade-off recorded above.

## Structured Depth Evidence

- depth_policy_version: `1`
- depth_facts_status: `not_applicable`
- primary_reason_code: none (compact path selected before Structured Depth)
- decisive_full_depth_triggers: none
- rejected_alternative: `structured_slice`, because PRD, SD and TP would add no decision beyond the approved UR
- missing_or_conflicting_facts: none
- depth_evidence_refs: this review

| check_id | result | evidence |
|---|---|---|
| coherent_outcome | `not_applicable` | compact path |
| authority_boundary | `not_applicable` | compact path |
| owner_consumer_coordination | `not_applicable` | compact path |
| full_depth_impacts_absent | `not_applicable` | compact path |
| migration_propagation_bounded | `not_applicable` | compact path |
| failure_recovery_local | `not_applicable` | compact path |
| independently_acceptable | `not_applicable` | compact path |

## PRD / SD Open Questions

| Question | Required gate | Impact |
|---|---|---|
| none | `none` | `warn` |

## Context Graph Impact

- context_graph_impact: `none`
- context_graph_refs: none
- context_graph_required_action: `none`
- context_graph_gate_effect: `none`
- context_graph_evidence: No owner or source-of-truth relationship changes.

## Next Permissible Step

- next_allowed_action: Apply the three edits, run the affected Core, CLI and MCP tests, re-record compatibility evidence, then record Code Review and closeout.
- forbidden_until_then: push, PR update, changes to MCP definition text or package projection rules.

## Quality Outlook

- quality_outlook: High confidence; all three failures are reproduced locally and have deterministic tests. Residual risk: other CI jobs still pending on run 47290979665.
