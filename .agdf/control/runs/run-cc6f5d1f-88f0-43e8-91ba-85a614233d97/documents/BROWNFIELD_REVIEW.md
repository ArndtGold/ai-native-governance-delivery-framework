# Brownfield Review: Run every Core test file in CI and guard against orphaned tests

Gate: Brownfield Review
Type: Brownfield Review
Mode: `post_ur_review`
Status: done

## Run

- run_id: run-cc6f5d1f-88f0-43e8-91ba-85a614233d97
- related_ur: .agdf/control/runs/run-cc6f5d1f-88f0-43e8-91ba-85a614233d97/documents/UR.md
- current_gate: Brownfield Review
- reviewer: Claude (agent, brownfield-analysis)
- reviewed_at: 2026-11-17

## Objective

Size and route the approved UR: wire the 23 Core test files that no npm script names into CI, add a guard against
new orphaned Core tests, and handle failures that the first runs reveal. The review ran all 23 files once on the
branch base `main` 594bf666 (worktree `.claude/worktrees/core-tests-ci`, branch `agdf/core-tests-in-ci`).

## UI / UX Impact Routing

- delivery_context: brownfield
- ui_ux_impact: none
- ui_ux_impact_reason: only npm test chains, the CI plan contract and its duration hints change; no product surface or user-visible behaviour
- ux_intent_definition_required: no
- ux_intent_definition_result: not_applicable

## Existing-System View

| Area | Existing owner or artefact | Evidence | Impact |
|---|---|---|---|
| Product semantics | none touched | no file under `packages/core/lib`, `plugins/agdf` or `packages/cli/lib` needs a change for the 21 passing files | none |
| Source of truth | `scripts/ci-plan.mjs` (`testInventory` expands npm chains from `smoke-test`; "CI test coverage mismatch" guard), `scripts/ci-test-domains.mjs` (area per npm script, file overrides) | `testInventory` only follows `npm run` and `node` / `node --test` commands; nothing enumerates `packages/core/test/` | low |
| Runtime path | CI workflows call `verify-agdf.yml` with suite `cli`; partitions come from `ciJobs` | `.github/workflows/agdf-guardrails.yml` uses the defaults (scope all, suite cli) | low |
| UI / UX | none | not applicable | none |
| Persistence / data | none | tests use temporary directories | none |
| Tests / QA | 23 orphaned files; existing chains per area (`test:planned-urs`, `test:run-step-transaction`, `test:companion-run-view`, `test:plugin-mcp-cockpit-variant`, `test:run-revision`) | first run on Windows 11 / Node 22.22.3: 21 files pass (176 tests), `cockpit-draft-check` (1 of 5) and `history-read-bounds` (1 of 1) fail only with `EPERM` on `symlink`, the known missing local symlink privilege | medium |
| Release / operations | CI partition budget (`CI_TEST_BUDGET_SECONDS` 360) and duration hints in `scripts/ci-duration-baseline.json` | files without hints are scheduled at 90 s Windows / 45 s Linux each; local run took about 400 s for all 23 files, `cockpit-document-state` alone 111 s | low |

## Architecture Impact

- architecture_relevance: architecture-not-applicable
- architecture_impact: none
- architecture_reason: the change adds test file names to existing npm chains, a guard test in the existing CI plan contract and duration hints; module owners, interfaces, data, runtime and policy boundaries stay unchanged
- architecture_evidence: `scripts/ci-plan.mjs` and `scripts/ci-test-domains.mjs` already own inventory and classification; the guard only reads `testInventory()`
- architecture_missing_evidence: none
- architecture_next_owner_and_action: none

## Reuse And Parallel-Structure Risk

| Finding | Evidence | Risk | Required action |
|---|---|---|---|
| Reuse the existing inventory instead of a second test list | `scripts/ci-plan.mjs` comment "Expand the existing npm scripts, never a second test list" | none | The guard compares `packages/core/test/*-test.js` with `testInventory()` output; no new list of test files |
| Prefer existing chains per area | `scripts/ci-test-domains.mjs` areas and existing `node --test` chains | none | Add files to the chain of their area; a new script only where no chain fits, classified in `TEST_DOMAINS` |
| Duration hints | `scripts/ci-duration-baseline.json` `files` map | warn | Add measured Windows hints for the slow files so partitioning stays inside the budget |
| Two EPERM failures are local-only | error text `EPERM: operation not permitted, symlink` in both files | warn | Confirm on the PR CI (Linux and the Windows runner have the privilege); a real failure there is fixed in this Run or escalated |

## Mode / Slice Decision

- decision: quick_task
- required_next_gate: none
- scope_reason: Compact Delivery: CI wiring of existing tests plus a guard in the existing CI plan contract; no product semantics, no gate, permission, persistence, architecture, external API, public CLI or release behaviour changes; 21 of 23 files pass unchanged and the 2 failures are local privilege errors
- evidence: first-run table above; `scripts/ci-plan.mjs`, `scripts/ci-test-domains.mjs`, `scripts/ci-duration-baseline.json`
- transparency_note: PRD, SD and TP are skipped because no product or design decision is open; if the PR CI reveals a real defect in tested product code, the Run is re-evaluated and escalated to structured_slice

## Structured Depth Evidence

- depth_policy_version: 1
- depth_facts_status: not_applicable
- primary_reason_code: not_applicable
- decisive_full_depth_triggers: none
- rejected_alternative: structured_slice, because no product, design or plan decision exists that PRD, SD or TP would settle
- missing_or_conflicting_facts: none
- depth_evidence_refs: this review

| check_id | result | evidence |
|---|---|---|
| coherent_outcome | not_applicable | compact path selected before Structured Depth |
| authority_boundary | not_applicable | compact path selected before Structured Depth |
| owner_consumer_coordination | not_applicable | compact path selected before Structured Depth |
| full_depth_impacts_absent | not_applicable | compact path selected before Structured Depth |
| migration_propagation_bounded | not_applicable | compact path selected before Structured Depth |
| failure_recovery_local | not_applicable | compact path selected before Structured Depth |
| independently_acceptable | not_applicable | compact path selected before Structured Depth |

## PRD / SD Open Questions

| Question | Required gate | Impact |
|---|---|---|
| none | none | warn |

## Context Graph Impact

- context_graph_impact: none
- context_graph_refs: none
- context_graph_required_action: none
- context_graph_gate_effect: none
- context_graph_evidence: CI plan ownership is unchanged; no SoT entry or graph node changes

## Next Permissible Step

- next_allowed_action: Compact Delivery implementation on `agdf/core-tests-in-ci`: wire the 23 files, add the guard and duration hints, run the CI plan contract and the changed chains, then review and compact closeout
- forbidden_until_then: product code changes beyond a defect the first CI run proves; push or PR without the owner's instruction

## Quality Outlook

- quality_outlook: Low risk; the main uncertainty is whether the two locally EPERM-blocked files and the slow Cockpit files pass and fit the CI budget on the runners.

## Decision

- decision: pass
