# Brownfield Review: Four PR #101 regression fixes

Gate: Brownfield Review
Type: Brownfield Review
Mode: `post_ur_review`
Status: `done`

## Run

- run_id: run-7e61e932-2149-45a7-af71-bb392d66472e
- related_ur: .agdf/control/runs/run-7e61e932-2149-45a7-af71-bb392d66472e/documents/UR.md
- current_gate: Brownfield Review
- reviewer: Codex
- reviewed_at: 2026-12-23

## Objective

Repair the four specific failures reproduced on f04be157 in [PR #101](https://github.com/ArndtGold/ai-native-governance-delivery-framework/pull/101#pullrequestreview-6479605794). All four have an existing owner and a tested normal path. Only the boundary cases are missing.

## UI / UX Impact Routing

- delivery_context: `brownfield`
- ui_ux_impact: `low`
- ui_ux_impact_reason: Restore the existing version label and heading structure within the same chat pages. There is no new interaction, visual state or recovery choice.
- ux_intent_definition_required: `no`
- ux_intent_definition_result: `not_applicable`

## Existing-System View

| Area | Existing owner or artefact | Evidence | Impact |
|---|---|---|---|
| Product semantics | Existing PR review and accepted UR | Recovery is repeatable and conflicting data must survive | low |
| Source of truth | packages/core/lib/control-state/run-presentation.js | The stored heading already reserves the version even if its JSON is lost | low |
| Runtime path | run-step-transaction.js and owned-file-lock.js | One staging writer creates a temporary file, then a link, records its slot and writes bytes | low |
| UI / UX | presentation-markdown.js and presentation-delivery.js | Extra indentation in a numbered list hides the summary on a continued page | low |
| Persistence / data | run-archive-ownership.js | The current writer can produce an empty rollback index. Recovery already has the transaction, directory identities and staged file order. No schema or migration needed | low |
| Tests / QA | run-command-revision-test.js, revision-candidate-test.js, presentation-markdown.test.tsx | Extend interruption, approval and real renderer fixtures | low |
| Release / operations | scripts/payload-budget.js and compatibility:check | Check measured payload and any derived evidence locally. No rollout | low |

The AGDF maintainer owns .agdf/control/BRAND.md (sha256:960aeb2f12e3e17fea2fb8309045c76fb7b4c6d037f6cd62d59ecbbcf204d6f9). Decision clarity and calm information hierarchy apply to the existing revision label and heading. Verify both with rendered output and the simulated approval receipt. No new style or UI owner.

## Architecture Impact

- architecture_relevance: architecture-not-applicable
- architecture_impact: none
- architecture_reason: Internal consistency checks within the same locked transaction and the same page renderer restore existing behavior. No changed durable record meaning, public API, authority or trust boundary.
- architecture_evidence: packages/core/lib/control-state/run-archive-ownership.js, run-presentation.js and presentation-markdown.js at f04be157.
- architecture_missing_evidence: none
- architecture_next_owner_and_action: Extend these Core owners and the existing fixtures.

## Reuse And Parallel-Structure Risk

| Finding | Evidence | Risk | Required action |
|---|---|---|---|
| Repeat recovery | A one-time unlink failure leaves an empty rollback index | warn | Distinguish the pre-owner rollback case from an invalid writing index. Test replay and a fresh operation. |
| Ownership proof | A wrong directory in the temporary index or an unexplained lone witness was deleted | warn | Verify possible writer states before deleting any entry. Compare the entire directory after rejection. |
| Reserved numbering | SD 2, 3, 2 was accepted after record 3 was damaged | warn | Use the existing reservation in the content reuse branch. Test receipt version 4. |
| List context | Four columns at opening, three at closing leave the summary inside code | warn | Restore the existing fence context on the page. Assert headings and exact source bytes. |

## Mode / Slice Decision

- decision: `quick_task`
- required_next_gate: `none`
- scope_reason: Compact Delivery for four reproduced edge cases of PR #101. Restore existing rollback, ownership, numbering and display invariants locally with fixture tests. No expansion of persistence, authority, architecture or public contracts.
- evidence: .agdf/control/runs/run-7e61e932-2149-45a7-af71-bb392d66472e/documents/BROWNFIELD_REVIEW.md and the four linked PR review reproductions at f04be157.
- transparency_note: Bounded bug fixes reuse established behavior. No new product decision, protocol, document structure or persistence mechanism. Retain code review and local evidence. Escalate if a change to any such contract becomes necessary.

## Structured Depth Evidence

- depth_policy_version: 1
- depth_facts_status: not_applicable
- primary_reason_code: not_applicable
- decisive_full_depth_triggers: none
- rejected_alternative: verified_change cannot represent the distinct source owners.
- missing_or_conflicting_facts: none
- depth_evidence_refs: Review and scope above.

| check_id | result | evidence |
|---|---|---|
| coherent_outcome | not_applicable | Compact defect scope established above |
| authority_boundary | not_applicable | Compact defect scope established above |
| owner_consumer_coordination | not_applicable | Compact defect scope established above |
| full_depth_impacts_absent | not_applicable | Compact defect scope established above |
| migration_propagation_bounded | not_applicable | Compact defect scope established above |
| failure_recovery_local | not_applicable | Compact defect scope established above |
| independently_acceptable | not_applicable | Compact defect scope established above |

## PRD / SD Open Questions

| Question | Required gate | Impact |
|---|---|---|
| None. Native Windows and chat-host behavior remain beyond these local proofs. | none | warn |

## Context Graph Impact

- context_graph_impact: none
- context_graph_refs: none
- context_graph_required_action: none
- context_graph_gate_effect: none
- context_graph_evidence: The existing authority and ownership decisions stand. Keep reproduction evidence in this Run.

## Next Permissible Step

- next_allowed_action: Quick Task Execution after recording this review and route.
- forbidden_until_then: Implementation. No GitHub writes, release or merge.

## Quality Outlook

- quality_outlook: Reproduce each failure before fixing it. Test positive and negative archive paths, numbering and approval, rendered Markdown and affected generation. Review the final diff and state environment limits.