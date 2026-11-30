# Brownfield Review: Make the control-ui browser fixtures run on Windows

Gate: Brownfield Review
Type: Brownfield Review
Mode: `post_ur_review`
Status: `done`

## Run

- run_id: run-e5515337-dd2f-4627-b31c-924e345125cb
- related_ur: .agdf/control/runs/run-e5515337-dd2f-4627-b31c-924e345125cb/documents/UR.md
- current_gate: Brownfield Review
- reviewer: Claude (agent)
- reviewed_at: 2026-11-29

## Objective

Size and route the approved UR: replace the file-system path derivation `new URL(..., import.meta.url).pathname` with `fileURLToPath` in the control-ui Playwright test harness (five spec files on `main`, one fixture on the PR #84 stack), run the affected specs on Windows and recommend whether the browser cases belong in CI.

## UI / UX Impact Routing

- delivery_context: `brownfield`
- ui_ux_impact: `none`
- ui_ux_impact_reason: Only test harness files under `packages/control-ui/test/browser/` change. No product surface, text, state or interaction of the control UI or the Companion changes.
- ux_intent_definition_required: `no`
- ux_intent_definition_result: `not_applicable`

## Existing-System View

| Area | Existing owner or artefact | Evidence | Impact |
|---|---|---|---|
| Product semantics | none touched | the diff is limited to `packages/control-ui/test/browser/*.mjs` | `none` |
| Source of truth | Playwright specs and fixtures of control-ui | `packages/control-ui/test/browser/{decision-card,decision-close-integration,mcp-errors,preview-review,sdk-trace}.spec.mjs` on `main` (6e166cab); `companion-continuation-fixture.mjs` only on the PR #84 stack | `low` |
| Runtime path | test-only: Vite library build of the test hosts and the owned runtime fixture roots in `decision-close-integration.spec.mjs` | search for `import.meta.url).pathname`: 14 matches on `main`, plus one in the fixture on the PR #84 stack | `low` |
| UI / UX | none | no file under `packages/control-ui/src` changes | `none` |
| Persistence / data | none | test fixtures use temporary directories only | `none` |
| Tests / QA | `npm --prefix packages/control-ui run test:browser` (`playwright test`, `playwright.config.mjs`); CI plan `scripts/verify-ci.mjs` stage `ui-tests` runs service tests and Vitest only | `packages/control-ui/package.json` scripts; `scripts/verify-ci.mjs` lines 17 to 25 | `low` |
| Release / operations | none: test files are not part of the plugin payload, the eval fingerprints or the host-compatibility source set | search of `scripts`, `docs/compatibility` and `evals` for `control-ui/test` finds only a probe evidence note | `none` |

## Architecture Impact

- architecture_relevance: `architecture-not-applicable`
- architecture_impact: `none`
- architecture_reason: The change replaces one path conversion with its platform-correct equivalent inside test files. No module boundary, interface, data ownership, runtime or host contract, CI plan or security boundary changes.
- architecture_evidence: `packages/control-ui/test/browser/decision-card.spec.mjs`, `decision-close-integration.spec.mjs`, `mcp-errors.spec.mjs`, `preview-review.spec.mjs`, `sdk-trace.spec.mjs`, `companion-continuation-fixture.mjs`
- architecture_missing_evidence: `none`
- architecture_next_owner_and_action: none

## Reuse And Parallel-Structure Risk

| Finding | Evidence | Risk | Required action |
|---|---|---|---|
| Use the standard `fileURLToPath` from `node:url` at each call site instead of a new shared helper | each spec builds its own host; a helper module would add a new shared harness owner for a one-expression conversion | `none` | Import `fileURLToPath` per file and wrap the existing `new URL(...)` expressions; add no helper |
| The same fixture line exists on two bases | `companion-continuation-fixture.mjs` exists only on the PR #84 stack | `warn` | Fix it in one small commit on PR #84 and merge it up into #85 and #86; the `main` part stays independent and does not touch that file |

## Mode / Slice Decision

- decision: `quick_task`
- required_next_gate: `none`
- scope_reason: A bounded test harness defect with one mechanical fix pattern in six test files. No new user capability, product semantics, policy, persistence, architecture, CI or release change, and no formal artefact beyond this run's UR is needed. Executable test code changes, so Code Review stays mandatory.
- evidence: approved UR of this run; search results above; failing Windows run documented in run run-cce016cb TP_REVIEW.md Evidence Route Note.
- transparency_note: After the hosts build, other Windows failures may appear; they are reported per spec and become follow-ups, not part of this fix. The CI recommendation is written into the pull request text and changes no file.

## Structured Depth Evidence

- depth_policy_version: `1`
- depth_facts_status: `not_applicable`
- primary_reason_code: not_applicable
- decisive_full_depth_triggers: none
- rejected_alternative: verified_change (the change is not user-visible and spans two bases), structured_slice (no product semantics or cross-owner coordination to plan)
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

- next_allowed_action: Implement the path fix in the five spec files on `agdf/browser-fixture-windows-paths` and in the fixture on the PR #84 stack as Compact Delivery, run the affected specs on Windows, then code review and closeout.
- forbidden_until_then: Changes to test logic, assertions, cases or timeouts; changes to the CI plan; merges of any pull request.

## Quality Outlook

- quality_outlook: Good prospects. The fix is mechanical and local; the open point is which other Windows failures the full specs show once their hosts build.
