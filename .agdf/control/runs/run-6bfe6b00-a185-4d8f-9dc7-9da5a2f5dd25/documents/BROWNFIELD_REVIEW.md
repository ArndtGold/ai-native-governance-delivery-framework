# Brownfield Review: Independent verification of critical changes across a pull request

Gate: Brownfield Review
Type: Brownfield Review
Mode: post_ur_review
Status: done

## Run

- run_id: run-6bfe6b00-a185-4d8f-9dc7-9da5a2f5dd25
- related_ur: UR.md, approved version 1
- current_gate: SD, PRD revision under review
- reviewer: Codex (repository analysis)
- reviewed_at: 2026-12-24

## Objective

Reassess UR §§2–3 and the proposed AC-004 and AC-007 against the owners at 07a7d636c. Determine how they can challenge a critical claim before any defect is known and recheck a correction before closing a finding. Keep the four PR #101 corrections as historical controls.

## UI / UX Impact Routing

- delivery_context: brownfield
- ui_ux_impact: medium
- ui_ux_impact_reason: The existing review must distinguish a pending critical check without a known defect, an observed failure and a pending corrective check. Maintainers need a specific next action in each state. There is no new approval surface.
- ux_intent_definition_required: yes
- ux_intent_definition_result: pending internal definition before PRD readiness

## Existing-System View

Paths in the table are relative to plugins/agdf unless otherwise stated. Historical Run documents are under `.agdf/control/runs/<run_id>/documents` in the repository.

| Area | Existing owner or artefact | Evidence | Impact |
|---|---|---|---|
| Product semantics | Quality contract, Task Plan Review, Code Review | `plugins/agdf/meta/contracts/quality.md` lines 47–68 requires negative cases for critical new rules, targeted replay for corrections and a stop when covered. It leaves independent assignment for both purposes unspecified. The existing `code-review` skill evaluates the actual diff. | high |
| Source of truth | Repository .agdf/control/SOT_REGISTRY.md and CG-QUALITY-CONTRACT | The shared quality contract owns evidence reuse and normalized findings. Review skills consume those rules. | high |
| Runtime path | Core normalized finding evaluation, QA and prepared closeout | Repository packages/core/lib/control-evaluation/normalized-gaps.js lines 20–49 checks fields and routes. Concrete evidence text alone cannot establish reviewer independence or revision relevance. | medium |
| UI / UX | Current review reports, skills/qa-gate/SKILL.md and skills/delivery-closeout/SKILL.md lines 98–127 | A finding has one next step. The handoff must distinguish missing review from failed behavior and an unavailable PR from a reviewed candidate. No central UI hook or view needs another owner. | medium |
| Persistence / data | Durable review reports, QA receipts | meta/contracts/quality.md lines 217–246 protects classifications and historical reports. Keep prior evidence and decisions intact. | low |
| Tests / QA | Regression tests and correction review | run-7e61e932-2149-45a7-af71-bb392d66472e/CODE_REVIEW.md identifies failure combinations, receipt and renderer observations and the self-review boundary. | high |
| Release / operations | Existing PR checks and closeout | Repository CONTRIBUTING.md and CG-QUALITY-CONTRACT require current candidate evidence. The description and combined claims need an explicit comparison. No publishing or release tooling changes. | medium |

## Architecture Impact

- architecture_relevance: relevant
- architecture_impact: medium
- architecture_reason: The shared policy determines whose review can close a finding. Run-level evidence may remain valid for individual claims without covering their interaction at a particular PR head.
- architecture_evidence: meta/contracts/quality.md §§ Verification Effectiveness And Completion and Normalized Review Gaps, Core normalizedGapProblems, skills/code-review/SKILL.md and skills/delivery-closeout/SKILL.md.
- architecture_missing_evidence: none for routing. The reports disclose the absence of independent follow-up. They do not prove which defects a second reviewer would have found.
- architecture_next_owner_and_action: SD should map the shared rule to review authors, the existing Core evaluator, QA and closeout. Separate mechanically checkable evidence from reviewer judgment and preserve compatibility with existing records.

## Reuse And Parallel-Structure Risk

| Finding | Evidence | Risk | Required action |
|---|---|---|---|
| problem — Reproduction evidence can come entirely from the correction author | QA_REPORT.md in run-50ea0f4f-4d5e-42e6-b99d-c1de367db8ac line 40 and run-ba8f2abe-3824-4feb-8c9d-7b03d8dadd18 line 44 disclose author checks after independent review | warn | PRD defines critical impact and independence. SD reuses the quality owner, normalized finding and evidence route. |
| problem — A Run verdict does not cover every interaction of the combined candidate | CG-QUALITY-CONTRACT requires applicable evidence. UR §5 identifies the conflicting ino = 0 claim and actual refusal. | warn | Closeout compares the target, head, aggregate changes and current description. Preserve existing Run and Parent boundaries. |
| problem — An indirect assertion can pass with the promised result still wrong | UR §5 and the correction review distinguish an approval question from rendered headings and a displayed version from its receipt | warn | SD and TP review trace consequential assumptions to outcomes. QA checks the assertion at the affected boundary. |

No retained debt decision. Reuse the current reports, gap types and review owners. Adding a separate review ledger or a second QA verdict would create competing answers.

## Mode / Slice Decision

- decision: structured_delivery
- required_next_gate: PRD
- scope_reason: authority_policy_security_depth — Requiring independent evidence before a positive conclusion on a critical change, including one without a reported failure, changes what Code Review and QA may rely on. Reject structured_slice because the authority_boundary check fails. See Structured Depth Evidence and the two cited QA reports.
- evidence: Structured Depth Evidence below, UR §§3–7, quality.md lines 47–68 and 204–269, and the two QA reports above.
- transparency_note: Quick Task and Verified Change cannot settle a new decision policy by a local check. PRD defines the criteria, SD assigns their enforcement and TP exercises the boundary cases. The number of files and teams is immaterial.

## Structured Depth Evidence

- depth_policy_version: 1
- depth_facts_status: complete
- primary_reason_code: authority_policy_security_depth
- decisive_full_depth_triggers: authority_policy_security_depth
- rejected_alternative: structured_slice
- missing_or_conflicting_facts: none
- depth_evidence_refs: UR §§3–7, Existing-System View and Reuse And Parallel-Structure Risk above, CG-QUALITY-CONTRACT

| check_id | result | evidence |
|---|---|---|
| coherent_outcome | pass | UR §2 names one outcome, a defensible merge recommendation for a specific candidate. |
| authority_boundary | fail | UR §§2–3 require counterexamples and independent rechecks. Proposed AC-004 makes a separate assignment mandatory for critical claims even when no failure has been reported. The author-only QA examples establish the difference from current evidence. |
| owner_consumer_coordination | pass | The shared contract, existing reviews, QA and closeout can change together without an external cutover. |
| full_depth_impacts_absent | fail | A shared policy at the review-to-QA boundary changes the meaning of resolved for downstream consumers. This is the same policy trigger, with no separate public API or host change required. |
| migration_propagation_bounded | pass | The prospective rule can preserve recorded decisions and receipts as required by quality.md lines 243–246. |
| failure_recovery_local | pass | An unverified finding can stay open with the existing evidence route. Recheck affected claims on the current candidate without changing earlier approvals. |
| independently_acceptable | pass | UR §5 provides four before/after cases, a self-review case, a description mismatch and a low-risk control independent of the next release. |

## PRD / SD Open Questions

| Question | Required gate | Impact |
|---|---|---|
| Which changes are critical, how does independence apply before and after a defect and how is an unavailable agent reported? | PRD | warn |
| What remains valid after a head, target or description change? | PRD | warn |
| Where can the existing consumers verify completeness and where is reviewer judgment required? | SD | warn |

## Context Graph Impact

- context_graph_impact: update_existing_node
- context_graph_refs: CG-QUALITY-CONTRACT
- context_graph_required_action: update
- context_graph_gate_effect: warning
- context_graph_evidence: The existing node covers test scope, applicability and candidate identity. Reconcile its evidence and exit criterion with the implemented review rule during delivery. No new node or change to the graph in this review.

## Next Permissible Step

- next_allowed_action: Reassess the existing UX intent for this PRD candidate, then present the revision. Rebind the SD only after a deliberate PRD decision.
- forbidden_until_then: No downstream approval, implementation, retrospective finding rewrite or release action.

## Quality Outlook

- quality_outlook: Reuse the four evidence pairs at f04be157 and 781a87325. Contrast a preventive check without a finding, an observed failure, corrective replay and a noncritical edit. Keep the ino = 0 contradiction check and reuse unrelated evidence. This review used repository evidence only.

## Revision Review

- review_basis: sha256:5ece93a46522a9dd2c5991179430dc6e2edf7ebb4c89272f96ff6dbcdc100b05
- assessed_change: AC-004 now covers critical behavior and decisive evidence before a failure is reported as well as after correction. AC-007 excludes routine edits and limits mixed work to plausible interactions. A single assignment on one candidate may cover both purposes.
- existing_owner: The quality contract already requires negative cases, targeted replay and timely completion. The Code Review skill owns diff assessment. The plugin catalog at 07a7d636c has no independent-verification entry. The skill and both host integrations remain proposed work.
- consequence: Preserve the structured delivery route and existing authority. Record preventive support with the claim in Code Review. Use the existing gap route for missing proof and an actual finding for observed failure. An independent return is required to resolve the critical correction. QA and delivery must distinguish the two purposes. Renew the SD against the revised PRD.
- boundary: The existing Core reader can validate declared rows but cannot infer an omitted critical risk or authenticate a reviewer. No new gate, product surface, historical retest or release change follows. No live delegation was exercised.
