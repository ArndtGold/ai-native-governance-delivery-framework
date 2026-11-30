# Brownfield Review: Stabilize the Companion reader session notice test

Gate: Brownfield Review
Type: Brownfield Review
Mode: `post_ur_review`
Status: `done`

## Run

- run_id: run-1e669a72-0db0-496b-b3d0-78160636e742
- related_ur: .agdf/control/runs/run-1e669a72-0db0-496b-b3d0-78160636e742/documents/UR.md
- current_gate: Brownfield Review
- reviewer: Claude (agent)
- reviewed_at: 2026-11-29

## Objective

Size and route the approved UR: make two timing-dependent reader-notice cases in `packages/control-ui/test/companion-reading.test.tsx` wait for the notice with `waitFor`, on the PR #84 stack, keeping all assertions.

## UI / UX Impact Routing

- delivery_context: `brownfield`
- ui_ux_impact: `none`
- ui_ux_impact_reason: Only a Vitest test file changes. The Companion reader, its notices and texts stay unchanged.
- ux_intent_definition_required: `no`
- ux_intent_definition_result: `not_applicable`

## Existing-System View

| Area | Existing owner or artefact | Evidence | Impact |
|---|---|---|---|
| Product semantics | none touched | the diff is limited to `packages/control-ui/test/companion-reading.test.tsx` | `none` |
| Source of truth | Companion reader tests on the PR #84 stack | the two cases were added by 55ed4929; they are absent on `main` | `low` |
| Runtime path | test-only: React Testing Library with Vitest and jsdom | `packages/control-ui/vitest.config.mjs` includes `test/*.test.tsx` | `low` |
| UI / UX | none | no file under `packages/control-ui/src` changes | `none` |
| Persistence / data | none | the cases use in-memory fixtures | `none` |
| Tests / QA | CI stage `ui-tests` (`npm test` of control-ui) | failing job 141274723093 on PR #84 at 03a410aa; the same file passes locally 6 of 6 times | `low` |
| Release / operations | none: test files are outside payload, eval fingerprints and compatibility sources | earlier search of `scripts`, `docs/compatibility` and `evals` | `none` |

## Architecture Impact

- architecture_relevance: `architecture-not-applicable`
- architecture_impact: `none`
- architecture_reason: Two test cases switch from a single synchronous read to the library's standard `waitFor` polling. No module boundary, interface, data ownership, runtime or host contract changes.
- architecture_evidence: `packages/control-ui/test/companion-reading.test.tsx`
- architecture_missing_evidence: `none`
- architecture_next_owner_and_action: none

## Reuse And Parallel-Structure Risk

| Finding | Evidence | Risk | Required action |
|---|---|---|---|
| Reuse the already imported `waitFor` from `@testing-library/react` instead of extra `act` rounds, timers or a helper | line 2 of the test file imports `waitFor`; other cases in the file already use `findBy` queries that poll | `none` | Wrap only the reader-notice read in `waitFor`; keep the following synchronous assertions |
| A `waitFor` on "exactly one notice" could pass before a second notice appears | the neighbouring case asserts a single notice | `warn` | Keep the existing synchronous length and text assertions after the wait, so a later second notice still fails the case |

## Mode / Slice Decision

- decision: `quick_task`
- required_next_gate: `none`
- scope_reason: A timing-dependent test in one file, fixed with the testing library's standard wait. No product semantics, user capability, policy, persistence, architecture, CI or release change. Executable test code changes, so Code Review stays mandatory.
- evidence: approved UR of this run; CI job 141274723093; local 6 of 6 passing runs of the file at 03a410aa.
- transparency_note: The timing failure is not reliably reproducible locally; local repetition and load runs are indirect evidence, the decisive proof is a green "Cockpit UI · Linux22" check on the new heads of PR #84, #85 and #86.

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

- next_allowed_action: Change the two cases on `agdf/pr84-continuation-locks` as Compact Delivery, run the file repeatedly and under load plus the full control-ui Vitest suite, then code review and closeout.
- forbidden_until_then: Changes to product code, other test cases, timeouts or Vitest configuration; changes on `main`; merges of any pull request.

## Quality Outlook

- quality_outlook: Good prospects. The change is small and uses the standard wait of the testing library; the remaining uncertainty is that only CI can show the timing failure is gone.
