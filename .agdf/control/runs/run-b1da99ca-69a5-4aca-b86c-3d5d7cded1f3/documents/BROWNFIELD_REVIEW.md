# Brownfield Review: Restore docs/01-framework-ueberblick.md to the AGDF framework overview

Gate: Brownfield Review
Type: Brownfield Review
Mode: `post_ur_review`
Status: `done`

## Decision

- decision: pass

## Run

- run_id: run-b1da99ca-69a5-4aca-b86c-3d5d7cded1f3
- related_ur: .agdf/control/runs/run-b1da99ca-69a5-4aca-b86c-3d5d7cded1f3/documents/UR.md (approved)
- current_gate: Brownfield Review
- reviewer: Claude Code (agent self-review)
- reviewed_at: 2026-12-17

## Objective

Size the approved restoration of one Markdown page from Git commit `6593d25c`, including the correction of its six image paths.

## UI / UX Impact Routing

- delivery_context: `brownfield`
- ui_ux_impact: `none`
- ui_ux_impact_reason: Documentation text only. No user-facing capability, decision, state, feedback or recovery behavior changes.
- ux_intent_definition_required: `no`
- ux_intent_definition_result: `not_applicable`

## Existing-System View

| Area | Existing owner or artefact | Evidence | Impact |
|---|---|---|---|
| Product semantics | Runtime contracts under `plugins/agdf/meta/`; the page is explanatory | `docs/handbook/de/README.md` lists the overview under supplementary explanations | `none` |
| Source of truth | `docs/01-framework-ueberblick.md` | README lines 266 and 288, `docs/00-manifest.md` line 278, `docs/04-wissen-nutzbar-halten.md` line 172, both handbook READMEs | `low` |
| Runtime path | none | No `package.json`, sync or page-build script references the page | `none` |
| UI / UX | none | Markdown page only | `none` |
| Persistence / data | none | Remaining references are historical records under `.agdf/control/archive/` and describe earlier states | `none` |
| Tests / QA | `scripts/community-health-test.mjs` | Line 35 copies the page into its fixture | `low` |
| Release / operations | none | Commit, push and release are outside the approved UR | `none` |

## Architecture Impact

- architecture_relevance: `architecture-not-applicable`
- architecture_impact: `none`
- architecture_reason: One explanatory Markdown page is restored. No module, interface, data ownership, compatibility, runtime or policy boundary is affected.
- architecture_evidence: Repository search for the path finds documentation links, one test fixture entry and archived records only.
- architecture_missing_evidence: `none`
- architecture_next_owner_and_action: none

## Reuse And Parallel-Structure Risk

| Finding | Evidence | Risk | Required action |
|---|---|---|---|
| Historical content is reused; no new page is created | `git show 6593d25c:docs/01-framework-ueberblick.md`, 2920 words, title "Framework-Überblick" | `none` | Restore from this commit |
| Historical image paths `../assets/` do not resolve from `docs/` | All six target files exist under `docs/assets/`; sibling pages use `assets/` | `warn` | Correct the six paths as approved in the UR |
| The displaced MGDF paper must not be lost | Identical copy in the archived run `cockpit-draft-check-integration-20261009-01`, confirmed by byte comparison, and commit `f594e63f` | `none` | No action |

## Mode / Slice Decision

- decision: `quick_task`
- required_next_gate: `none`
- scope_reason: Narrow local correction of one documentation page with content from Git history. No new product semantics and no architecture, policy, persistence or contract effect.
- evidence: Existing-System View above; repository search for `01-framework-ueberblick`; existence check of the two page links and six images.
- transparency_note: PRD, SD and TP are skipped because the approved UR already fixes source commit, exact deviations and acceptance signals.

## Structured Depth Evidence

- depth_policy_version: `1`
- depth_facts_status: `not_applicable`
- primary_reason_code: not applicable, compact path selected before structured depth
- decisive_full_depth_triggers: none
- rejected_alternative: `verified_change`; it would add a separate record without additional proof for a one-page text restoration
- missing_or_conflicting_facts: none
- depth_evidence_refs: none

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
- context_graph_evidence: One-off restoration of an existing page; no reusable decision, risk or ownership change.

## Next Permissible Step

- next_allowed_action: Restore the page within the approved UR scope, run the listed checks and record the evidence.
- forbidden_until_then: Any other file change, commit, push or release.

## Quality Outlook

- quality_outlook: Good. The result can be checked exactly against commit `6593d25c`.
