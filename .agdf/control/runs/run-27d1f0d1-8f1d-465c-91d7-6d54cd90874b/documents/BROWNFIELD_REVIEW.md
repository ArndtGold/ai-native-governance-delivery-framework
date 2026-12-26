# Brownfield Review: Startup reporting for AGDF 0.34.1

Gate: Brownfield Review
Type: Brownfield Review
Mode: post_ur_review
Status: done

## Run

- run_id: run-27d1f0d1-8f1d-465c-91d7-6d54cd90874b
- related_ur: .agdf/control/runs/run-27d1f0d1-8f1d-465c-91d7-6d54cd90874b/documents/UR.md
- current_gate: Brownfield Review
- reviewer: Codex
- reviewed_at: 2026-12-26

## Objective

Correct two lossy readings of existing evidence from the approved UR on a04d4a26c. In the PR #105 worktree the startup facts showed revise and zero findings. Doctor reported no_active_runs with zero active Runs, 26 completed and one superseded. The native Codex 0.178.0 hook list showed the runtime hook trusted and enabled alongside a modified Companion. The CLI returned host_unverified.

## UI / UX Impact Routing

- delivery_context: brownfield
- ui_ux_impact: low
- ui_ux_impact_reason: Restore existing idle and trust distinctions in the current feedback. No new action, decision, activation, recovery flow or preview. Native permission and separate proof of execution remain decisive.
- ux_intent_definition_required: no
- ux_intent_definition_result: not_applicable

## Existing-System View

| Area | Existing owner or artefact | Evidence | Impact |
|---|---|---|---|
| Product semantics | packages/core/lib/control-state/aggregate.js | No active Runs already has a reason and a policy-dependent delivery status. Retain both in Core. | none |
| Source of truth | packages/core/lib/control-evaluation/doctor.js and Codex hooks/list | Doctor owns the inventory, Codex owns trust. | none |
| Runtime path | scripts/sync-plugin-runtime.js and packages/cli/lib/runtime-check-consent/codex-hooks.js | Startup drops the reason. The observer only recognizes a single digest. | low |
| UI / UX | packages/cli/lib/host-adapters/codex/runtime-check.js | Already distinguishes modified, disabled, trusted but unverified, and unavailable. | low |
| Persistence / data | packages/cli/lib/runtime-check-consent/state.js | No change to receipts, user settings or Run state semantics. | none |
| Tests / QA | packages/cli/scripts/repository-control-startup-test.js and codex-hook-observation-test.js | Idle fixture expects the lossy value. Expand the checks for real findings and contradictory evidence. | low |
| Release / operations | RELEASE.md | The standard version command requires the previous tag. No agdf-v0.34.0 tag locally or on origin on 2026-12-26. | low |

## Architecture Impact

- architecture_relevance: relevant
- architecture_impact: low
- architecture_reason: Existing host input and summary adapters lose valid evidence. Restore its interpretation locally without extending the interface, authority, execution path or storage.
- architecture_evidence: plugins/agdf/scripts/instruction-footprint.mjs requires exactly status and findings in automatic_check. The status is a string. The native observation uses Codex trustStatus independently of currentHash. Existing fields and the existing no_active_runs reason suffice.
- architecture_missing_evidence: none
- architecture_next_owner_and_action: Keep normalization inside the existing hook generator and native observer. Verify generated output, error states and genuine CLI metadata.

## Reuse And Parallel-Structure Risk

| Finding | Evidence | Risk | Required action |
|---|---|---|---|
| problem — interpreting zero as idle could mask failure | doctor.js includes an explicit empty_inventory only when appropriate. A Run can independently need revision. | warn | Reuse the reason only with consistent complete evidence. Exercise the generated hook and prove Core output is unchanged. |
| problem — unrecognized Codex observation | The single digest check rejects two complete slash-separated sha256 values before runtime-check.js can classify trust. | warn | Bound input to the two shapes and retain full values, command matching, unique selection and trust checks. Check near misses. |

## Mode / Slice Decision

- decision: quick_task
- required_next_gate: none
- scope_reason: Two local correctness fixes in existing read-only projections restore already defined evidence. No new product behavior beyond the approved UR, new permission, policy, protocol, schema, persistence, approval, activation or release process. Existing regression fixtures and live observations provide direct checks.
- evidence: UR sections 3–6, the two observed failures, the existing owner paths above and the clean source baseline a04d4a26c. Documentation and generated assets follow the same owners.
- transparency_note: Compact Delivery with full Run evidence, Code Review and closeout. The trivial single-function exception does not apply. Reassess if a public contract, permission rule or coordination boundary must change. The missing release tag limits version preparation only.

## Structured Depth Evidence

- depth_policy_version: 1
- depth_facts_status: not_applicable
- primary_reason_code: not_applicable
- decisive_full_depth_triggers: none
- rejected_alternative: verified_change requires a single canonical owner. The two existing local adapters have distinct sources.
- missing_or_conflicting_facts: none
- depth_evidence_refs: Approved UR, existing-system table and mode decision above.

| check_id | result | evidence |
|---|---|---|
| coherent_outcome | not_applicable | Compact route selected before structured depth. |
| authority_boundary | not_applicable | Evidence interpretation only. |
| owner_consumer_coordination | not_applicable | Existing shared generator and observer. |
| full_depth_impacts_absent | not_applicable | No authority expansion. |
| migration_propagation_bounded | not_applicable | Normal generated plugin. |
| failure_recovery_local | not_applicable | No migration. |
| independently_acceptable | not_applicable | Both defects have local reproductions. |

## PRD / SD Open Questions

| Question | Required gate | Impact |
|---|---|---|
| When will the actual prior release tag exist? Recheck before attempting the version command. | none | warn |

## Context Graph Impact

- context_graph_impact: none
- context_graph_refs: none
- context_graph_required_action: none
- context_graph_gate_effect: none
- context_graph_evidence: No authority or source ownership moves. Record these local regression cases in the owning tests and Run evidence.

## Next Permissible Step

- next_allowed_action: Implement only the approved corrections, test against generated and native inputs and review before closeout.
- forbidden_until_then: No release claims, tag, publication, installation changes or approval changes.

## Quality Outlook

- quality_outlook: Reproduce both defects. Verify policy, ambiguity, finding and permission boundaries. Independently challenge false trust and hidden findings in the candidate. Keep execution and native permission evidence separate.
