# Brownfield Review: Fix the remaining control-ui browser spec failures on Windows

Gate: Brownfield Review
Type: Brownfield Review
Mode: `post_ur_review`
Status: `done`

## Run

- run_id: run-92ac6d5e-c83b-4f76-9cdc-79ebf139561e
- related_ur: .agdf/control/runs/run-92ac6d5e-c83b-4f76-9cdc-79ebf139561e/documents/UR.md
- current_gate: Brownfield Review
- reviewer: Claude (agent)
- reviewed_at: 2026-11-29

## Objective

Size and route the approved UR: fix the three remaining Windows failures in the control-ui Playwright specs `decision-close-integration`, `preview-review` and `sdk-trace` in test files only, on a branch stacked on PR #87, and show the five specs passing together on Windows.

## UI / UX Impact Routing

- delivery_context: `brownfield`
- ui_ux_impact: `none`
- ui_ux_impact_reason: Only Playwright test files under `packages/control-ui/test/browser/` change. No product surface, text, state or interaction of the control UI, the Cockpit or the Companion changes.
- ux_intent_definition_required: `no`
- ux_intent_definition_result: `not_applicable`

## Existing-System View

| Area | Existing owner or artefact | Evidence | Impact |
|---|---|---|---|
| Product semantics | none touched | the UR limits the diff to test files; a failure caused by product code is reported only | `none` |
| Source of truth | Playwright specs of control-ui | `packages/control-ui/test/browser/decision-close-integration.spec.mjs` lines 106 to 108, `preview-review.spec.mjs` line 40, `sdk-trace.spec.mjs` case at line 945 on `agdf/browser-fixture-windows-paths` (9b0e71ed) | `low` |
| Recording outcome contract | Core recording through the PRD definition fixture | `packages/core/test/preview-session-test.js` line 20 and `packages/core/test/preview-presentation-test.js` line 113 expect `accepted` for the same `record(true)` call that the browser spec expects as `recorded` | `low` |
| Runtime path | test-only: generated ES module of the synthetic decision host; Vite library builds of the test hosts; in-memory MCP SDK host of `sdk-trace` | the generated module imports `JSON.stringify(join(...))` paths; Node on Windows requires file URLs for absolute ESM specifiers | `low` |
| UI / UX | none | no file under `packages/control-ui/src` changes | `none` |
| Persistence / data | none | fixtures use temporary directories only | `none` |
| Tests / QA | `npx playwright test` in `packages/control-ui` with `playwright.config.mjs` (one worker, 60 s timeout); CI stage `ui-tests` runs no Playwright | `packages/control-ui/playwright.config.mjs`; `scripts/verify-ci.mjs` | `low` |
| Release / operations | none: test files are not part of the plugin payload, the eval fingerprints or the host-compatibility source set | earlier search of `scripts`, `docs/compatibility` and `evals` for `control-ui/test` (run run-e5515337 Brownfield Review) | `none` |

## Architecture Impact

- architecture_relevance: `architecture-not-applicable`
- architecture_impact: `none`
- architecture_reason: The change corrects test harness code and one stale test expectation. No module boundary, interface, data ownership, runtime or host contract, CI plan or security boundary changes.
- architecture_evidence: `packages/control-ui/test/browser/decision-close-integration.spec.mjs`, `preview-review.spec.mjs`, `sdk-trace.spec.mjs`
- architecture_missing_evidence: `none`
- architecture_next_owner_and_action: none

## Reuse And Parallel-Structure Risk

| Finding | Evidence | Risk | Required action |
|---|---|---|---|
| Use `pathToFileURL` from `node:url` at the generated imports instead of a new helper | `sdk-trace.spec.mjs` already uses `pathToFileURL` for the same purpose; three call sites in one template string | `none` | Wrap the three `join(...)` values in `pathToFileURL(...).href` and import the function |
| Align the browser expectation with the Core tests instead of changing Core | two Core tests assert `accepted` for the identical fixture call | `none` | Change only the browser spec expectation and cite the Core tests |
| The `sdk-trace` timeout cause is not yet known | passes alone in 8.5 s, timed out after 60 s in the combined run | `warn` | Reproduce in a combined run and fix in the harness; if the cause is product code, report it and keep it out of scope |

## Mode / Slice Decision

- decision: `quick_task`
- required_next_gate: `none`
- scope_reason: Three bounded test harness defects in three Playwright spec files, with no new user capability, product semantics, policy, persistence, architecture, CI or release change and no formal artefact beyond this run's UR. Executable test code changes, so Code Review stays mandatory.
- evidence: approved UR of this run; run run-e5515337 Code Review (Out-Of-Scope Observations) and PR #87 text; the Core tests named above.
- transparency_note: The `sdk-trace` cause is found during execution. If it turns out to be product code, the case is reported and the run closes with that open item instead of widening the scope.

## Structured Depth Evidence

- depth_policy_version: `1`
- depth_facts_status: `not_applicable`
- primary_reason_code: not_applicable
- decisive_full_depth_triggers: none
- rejected_alternative: verified_change (the change is not user-visible), structured_slice (no product semantics or cross-owner coordination to plan)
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

- next_allowed_action: Implement the three fixes on `agdf/browser-spec-remaining-failures` as Compact Delivery, run the five specs together on Windows before and after, then code review and closeout.
- forbidden_until_then: Changes to product code, the CI plan or other specs; weakening, removing or skipping assertions or cases; merges of any pull request.

## Quality Outlook

- quality_outlook: Good prospects for the import and the expectation fix. The open point is the `sdk-trace` timeout, whose cause is still unknown.
