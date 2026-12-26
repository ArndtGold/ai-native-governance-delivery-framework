# Brownfield Review: Keep a shown revision number reserved when its stored files are lost

Gate: Brownfield Review
Type: Brownfield Review
Mode: `post_ur_review`
Status: `done`

## Run

- run_id: run-ec19d57b-e4d1-4dcd-9836-fa5df7a850e9
- related_ur: UR 1
- current_gate: Brownfield Review
- reviewer: Claude Code (author of the later change)
- reviewed_at: 2026-12-25

## Objective

Keep a version number reserved after the files of a prepared revision were lost, within the existing allocation.

## UI / UX Impact Routing

- delivery_context: `brownfield`
- ui_ux_impact: `low`
- ui_ux_impact_reason: Only the number in the existing heading can differ after a loss. Wording, states, actions and recovery stay as they are.
- ux_intent_definition_required: `no`
- ux_intent_definition_result: `not_applicable`

## Existing-System View

| Area | Existing owner or artefact | Evidence | Impact |
|---|---|---|---|
| Product semantics | SD of run-ba8f2abe, numbers of damaged records stay reserved | UR 1 extends the case, not the rule | `low` |
| Source of truth | `candidatePresentations` and the ordinal callback in `packages/core/lib/control-state/run-presentation.js` | The only place that gives out revision numbers | `low` |
| Runtime path | `presentation.prepare` under the Run lock | The callback runs twice, before and after publication, and must give the same result. The own ID is excluded. | `medium` |
| UI / UX | Heading from `revision-presentation.js` | Text unchanged | `low` |
| Persistence / data | `.json`, `.document`, `.candidate`, `.chat` per presentation ID | Read only. The capsule `.candidate` names `sourceGate`. No format change. | `none` |
| Tests / QA | `packages/core/test/revision-candidate-test.js` | Existing cases for damaged records, duplicates, interruption and failed reads | `medium` |
| Release / operations | PR #104 on codex/quality-0.34.0 | Head changes, generated resources are built from the source | `low` |

## Architecture Impact

- architecture_relevance: `architecture-not-applicable`
- architecture_impact: `none`
- architecture_reason: One private reader inside the existing owner recognizes more remains. No new store, interface, format or dependency.
- architecture_evidence: `candidatePresentations` has no consumer outside `run-presentation.js` except `latestCandidatePresentation` in `revision-approval.js`, which uses only the latest valid record.
- architecture_missing_evidence: `none`
- architecture_next_owner_and_action: none

## Reuse And Parallel-Structure Risk

| Finding | Evidence | Risk | Required action |
|---|---|---|---|
| Extend the existing scan instead of adding a counter file | A second store could be lost or disagree in the same way | `none` | Keep the scan as the only source |
| Growing gaps | `sequence` already adds all damaged records at each preparation. The same rule for versions would skip a number again and again. | `warn` | Count unknown revisions only as far as the known numbers have no free place for them |
| Ordinary decision cards share the folder | Existing test: remains without a stored document do not change the number | `warn` | Count an unknown number only where a proposal capsule or delivery mark proves a revision |
| Failed reads | SDD-005 of run-ba8f2abe: a failed system call is reported, never skipped | `warn` | Keep reporting read errors, treat only missing files and invalid content as lost |

## Mode / Slice Decision

- decision: `quick_task`
- required_next_gate: `none`
- scope_reason: Local defect in one private function and its direct caller in one file. The approved rule stays the same, with no new product semantics, format, policy or architecture.
- evidence: Reproduction on 2b30cc57 with twelve cases, eight of them failing. Source inspection of the allocation, its callers and the stored files.
- transparency_note: The change is critical under the Quality Contract. It therefore needs regression tests and an independent verification by a separate agent before a positive review, although the path is compact.

## Structured Depth Evidence

- depth_policy_version: `1`
- depth_facts_status: `not_applicable`
- primary_reason_code: none
- decisive_full_depth_triggers: none
- rejected_alternative: none
- missing_or_conflicting_facts: none
- depth_evidence_refs: none

| check_id | result | evidence |
|---|---|---|
| coherent_outcome | `not_applicable` | Compact path |
| authority_boundary | `not_applicable` | Compact path |
| owner_consumer_coordination | `not_applicable` | Compact path |
| full_depth_impacts_absent | `not_applicable` | Compact path |
| migration_propagation_bounded | `not_applicable` | Compact path |
| failure_recovery_local | `not_applicable` | Compact path |
| independently_acceptable | `not_applicable` | Compact path |

## PRD / SD Open Questions

| Question | Required gate | Impact |
|---|---|---|
| none | `none` | `warn` |

## Context Graph Impact

- context_graph_impact: `none`
- context_graph_refs: none
- context_graph_required_action: `none`
- context_graph_gate_effect: `none`
- context_graph_evidence: Owner and dependencies stay the same.

## Next Permissible Step

- next_allowed_action: Implement the correction with regression tests, then independent verification and review.
- forbidden_until_then: Closeout, commit, merge and release.

## Quality Outlook

- quality_outlook: Good if the independent check confirms the number after each loss and no existing number changes.
