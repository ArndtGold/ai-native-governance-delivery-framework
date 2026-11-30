# Brownfield Review: Stabilize the Companion run switcher wait after a background snapshot change

Gate: Brownfield Review
Type: Brownfield Review
Mode: `post_ur_review`
Status: `done`

## Run

- run_id: run-902abfc4-d823-498f-acb4-da7132f1b07c
- related_ur: .agdf/control/runs/run-902abfc4-d823-498f-acb4-da7132f1b07c/documents/UR.md
- current_gate: Brownfield Review
- reviewer: Claude (agent)
- reviewed_at: 2026-11-29

## Objective

Size and route the approved UR: measure why the "Aktive Runs" switcher can appear later than 1 s in one Vitest case of `packages/control-ui/test/companion-reading.test.tsx`, then change only that case on the PR #84 stack so it waits according to the cause, with the same version on #84, #85 and #86.

## UI / UX Impact Routing

- delivery_context: `brownfield`
- ui_ux_impact: `none`
- ui_ux_impact_reason: Only a Vitest test case changes. The Companion reader, its run switcher and all texts stay unchanged.
- ux_intent_definition_required: `no`
- ux_intent_definition_result: `not_applicable`

## Existing-System View

| Area | Existing owner or artefact | Evidence | Impact |
|---|---|---|---|
| Product semantics | none touched | the UR limits the change to one test case; product behavior that looks wrong is reported only | `none` |
| Source of truth | Companion reader tests on the PR #84 stack | case at line 308 of `companion-reading.test.tsx` on #84 (efd3dd26), #85 (5f82903d) and #86 (9e602c55); #84 reads the switcher with `getByRole`, #85 and #86 with `findByRole` since 08755d1f | `low` |
| Runtime path | test-only: React Testing Library with Vitest and jsdom; the app under test re-reads the capture through `navigate(route, true, true)` after a `source_changed` freshness result and renders the switcher from `detail.active_run_ids` | `packages/control-ui/src/App.tsx` (freshness `check`, `updateAfterFailure`, `navigate`), `packages/control-ui/src/mcp/CompactCockpit.tsx` line 86 | `low` |
| UI / UX | none | no file under `packages/control-ui/src` changes | `none` |
| Persistence / data | none | the case uses in-memory fixtures | `none` |
| Tests / QA | CI stage `ui-tests` (`npm test` of control-ui runs Vitest) on Linux22, Linux24 and Win22 | failing job 141316052645 on PR #85 at 5f82903d | `low` |
| Release / operations | none: test files are outside payload, eval fingerprints and compatibility sources | earlier runs run-1e669a72 and run-e5515337 Brownfield Reviews | `none` |

## Architecture Impact

- architecture_relevance: `architecture-not-applicable`
- architecture_impact: `none`
- architecture_reason: One test case changes how it waits for an asynchronous UI update. No module boundary, interface, data ownership, runtime or host contract changes.
- architecture_evidence: `packages/control-ui/test/companion-reading.test.tsx`
- architecture_missing_evidence: `none`
- architecture_next_owner_and_action: none

## Reuse And Parallel-Structure Risk

| Finding | Evidence | Risk | Required action |
|---|---|---|---|
| Reuse the testing library's waits (`findByRole`, `waitFor`) or the existing fake-timer pattern of this file instead of a new helper | the file already imports `waitFor` and uses fake timers in other cases | `none` | Use the existing primitives; add no helper |
| The three branches carry different versions of the same line | #84 `getByRole`, #85 and #86 `findByRole` from 08755d1f | `warn` | Commit on #84 and resolve the merge on #85 and #86 to the new version, so all three match |
| The cause is not yet measured | the case passed on #84 with a synchronous read and failed on #85 with a 1 s wait | `warn` | Measure first; choose a bounded wait only if the switcher is shown to be slow, otherwise wait for the actual trigger |

## Mode / Slice Decision

- decision: `quick_task`
- required_next_gate: `none`
- scope_reason: A timing-dependent wait in one Vitest case on the PR #84 stack. No product semantics, user capability, policy, persistence, architecture, CI or release change. Executable test code changes, so Code Review stays mandatory.
- evidence: approved UR of this run; CI job 141316052645; the case and 08755d1f on the three branches.
- transparency_note: The cause is measured during execution. If the switcher turns out to depend on product behavior that looks wrong, that is reported and the run closes with an open item instead of widening the scope.

## Structured Depth Evidence

- depth_policy_version: `1`
- depth_facts_status: `not_applicable`
- primary_reason_code: not_applicable
- decisive_full_depth_triggers: none
- rejected_alternative: verified_change (not a user-visible change), structured_slice (no product semantics or cross-owner coordination to plan)
- missing_or_conflicting_facts: none
- depth_evidence_refs: none

| check_id | result | evidence |
|---|---|---|
| coherent_outcome | `not_applicable` | compact path selected |
| authority_boundary | `not_applicable` | compact path selected |
| owner_consumer_coordination | `not_applicable` | compact path selected |
| full_depth_impacts_absent | `not_applicable` | compact path selected |
| migration_propagation_bounded | `not_applicable` | compact path selected |
| failure_recovery_local | `not_applicable` | compact path selected |
| independently_acceptable | `not_applicable` | compact path selected |

## PRD / SD Open Questions

| Question | Required gate | Impact |
|---|---|---|
| none | `none` | `warn` |

## Context Graph Impact

- context_graph_impact: `none`
- context_graph_refs: none
- context_graph_required_action: `none`
- context_graph_gate_effect: `none`
- context_graph_evidence: No node, owner or source-of-truth relation changes.

## Next Permissible Step

- next_allowed_action: Measure the switcher timing on `agdf/pr84-continuation-locks`, change the case as Compact Delivery, run it repeatedly and under load plus the full control-ui Vitest suite, then code review, merge up into #85 and #86 and closeout.
- forbidden_until_then: Changes to product code, other test cases, global timeouts or Vitest configuration; changes on `main`; merges of any pull request.

## Quality Outlook

- quality_outlook: Good prospects. The change is confined to one test case; the open point is the measured cause, which decides between a bounded wait and waiting for a timer-driven refresh.
