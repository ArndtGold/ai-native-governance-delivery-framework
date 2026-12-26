# Brownfield Review: Windows revision CI duration and coverage

Gate: Brownfield Review
Type: Brownfield Review
Mode: post_ur_review
Status: done

## Run

- run_id: run-7f173392-7182-45e0-9fbf-179f2933f519
- related_ur: documents/UR.md
- current_gate: Brownfield Review
- reviewer: Codex
- reviewed_at: 2026-12-26

## Objective

Repair scheduling of the Windows revision checks on main at a04d4a26. Keep the executable inventory, assertions and time limits. Verify case coverage and distinguish local planning from Windows execution.

## UI / UX Impact Routing

- delivery_context: brownfield
- ui_ux_impact: none
- ui_ux_impact_reason: Existing internal CI partitions retain the existing graph naming convention. No user interaction changes.
- ux_intent_definition_required: no
- ux_intent_definition_result: not_applicable

## Existing-System View

| Area | Existing owner or artefact | Evidence | Impact |
|---|---|---|---|
| Product semantics | packages/core/lib | Only scheduling of checks for existing behavior is in scope. | none |
| Source of truth | packages/cli/package.json, packages/mcp-server/package.json | npm commands own coverage. scripts/ci-duration-baseline.json supplies estimates. | low |
| Runtime path | scripts/ci-plan.mjs, scripts/verify-ci.mjs | The planner expands npm commands, budgets each group, checks multiset identity and runs commands serially with their prerequisites. | low |
| UI / UX | .github/workflows/verify-agdf.yml | Uses existing graph labels for a variable number of jobs. | none |
| Persistence / data | scripts/ci-duration-baseline.json | Existing scheduling evidence only. No migration. | none |
| Tests / QA | scripts/ci-plan-test.mjs, packages/core/test/revision-candidate-test.js | The 33 top-level cases share deterministic setup. Each execution must own fresh temporary state. A missing case would distort verification. | medium |
| Release / operations | docs/development/verification.md | More Windows partitions add setup work. No change to publication, prerequisites or release acceptance. | low |

## Architecture Impact

- architecture_relevance: architecture-not-applicable
- architecture_impact: none
- architecture_reason: Internal test scheduling remains within repository verification. No change to public commands, contract ownership, approval authority, persisted product state or supported host behavior.
- architecture_evidence: scripts/ci-plan.mjs already partitions commands and checks exact coverage. scripts/verify-ci.mjs passes argument arrays to Node. The workflow consumes generated partitions and keeps its limits.
- architecture_missing_evidence: none
- architecture_next_owner_and_action: Repository verification maintains timing data and partition checks in the existing planner.

## Reuse And Parallel-Structure Risk

| Finding | Evidence | Risk | Required action |
|---|---|---|---|
| Earlier costs underestimate cumulative Windows time. | Run 51981787381 job 160756547118 recorded 114.0 and 158.5 seconds. The final timeout is incomplete. | warn | Keep completed timings with their job IDs. Preserve 50% headroom and the existing execution limits. |
| One whole candidate file can exceed the estimate even by itself. | Job 160715890502 recorded 250.9 seconds. The default npm command runs 33 cases, including generated loss cases. | warn | Partition the test workload using the existing planner. Compare the union with an unfiltered invocation, including multiplicity. Avoid a second inventory. |
| Scope of local proof | The pre-test checkout failed twice. The final attempt reached the tests. | warn | Track actual Windows CI separately. Keep checkout, retries and execution limits unchanged. |

## Mode / Slice Decision

- decision: quick_task
- required_next_gate: none
- scope_reason: Bounded correction to cost hints and the existing local planner. The accepted invariant is already executable. No product, architecture, persistence, release mechanism or policy decision.
- evidence: Approved UR, existing planning and execution limits, linked Windows logs, npm inventory, current first-fit planner and planner tests. Regression and independent coverage review are required before closeout.
- transparency_note: Compact Delivery with an explicit review of false-green risk. A local pass alone cannot establish Windows completion.

## Structured Depth Evidence

- depth_policy_version: 1
- depth_facts_status: not_applicable
- primary_reason_code: not_applicable
- decisive_full_depth_triggers: none
- rejected_alternative: A bounded scheduling bug with an existing regression harness fits Compact Delivery. Verified Change would require deterministic validation of the whole outcome including variable Windows execution.
- missing_or_conflicting_facts: none
- depth_evidence_refs: Approved UR and owner evidence above.

| check_id | result | evidence |
|---|---|---|
| coherent_outcome | not_applicable | One local scheduling correction. |
| authority_boundary | not_applicable | Existing rules retained. |
| owner_consumer_coordination | not_applicable | Existing job matrix consumers. |
| full_depth_impacts_absent | not_applicable | No product or release contract change. |
| migration_propagation_bounded | not_applicable | No migration. |
| failure_recovery_local | not_applicable | Revert the isolated scheduling change. |
| independently_acceptable | not_applicable | Reproduce old grouping and compare test inventories. |

## PRD / SD Open Questions

| Question | Required gate | Impact |
|---|---|---|
| What elapsed times will the new Windows jobs record? Check on the actual candidate in GitHub CI. | none | warn |

## Context Graph Impact

- context_graph_impact: none
- context_graph_refs: none
- context_graph_required_action: none
- context_graph_gate_effect: none
- context_graph_evidence: The existing CG-QUALITY-CONTRACT principle of evidence applicability is unchanged. Scheduling hints and regression cases belong in the planner and this Run.

## Next Permissible Step

- next_allowed_action: Implement the bounded correction, exercise the planner and compare all test cases before Code Review.
- forbidden_until_then: No claim of successful Windows execution, merge, release or change to approved quality thresholds.

## Quality Outlook

- quality_outlook: Reproduce the old overload. Verify every affected test exactly once, generated matrices, preparation and budgets. Independently challenge missed or duplicated tests. Report pending native CI explicitly.
