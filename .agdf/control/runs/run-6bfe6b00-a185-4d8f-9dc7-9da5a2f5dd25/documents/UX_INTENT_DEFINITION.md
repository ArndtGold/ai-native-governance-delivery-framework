# UX Intent Definition: What remains to be checked before merge?

Status: ready
- decision: ready
Based on: approved UR v1 and BROWNFIELD_REVIEW.md for run-6bfe6b00-a185-4d8f-9dc7-9da5a2f5dd25
Date: 2026-12-24
Owner: Codex, UX analysis for AGDF maintainers

This reassessment informs the proposed PRD revision. The current approval remains effective pending a deliberate replacement decision.

## 1. Routing Evidence

- delivery_context: brownfield
- ui_ux_impact: medium
- ui_ux_impact_reason: A critical claim may await verification before anyone has observed a failure. The existing report must distinguish that state from an observed defect and a pending corrective check. Maintainers need one specific next action in each case.
- ux_intent_definition_required: yes

## 2. Intent And Success

- primary_user_intent: Decide whether a merge recommendation is supported and identify the smallest useful follow-up.
- success_signal: A maintainer can name the claim, observed outcome, reviewer and revision, distinguish missing proof from a reproduced failure, and explain which conclusion applies to the whole PR.
- primary_decision_or_action: Inspect the reason and follow the indicated review or correction step. Consider a recommendation only for the assessed candidate when applicable prerequisites are met.

## 3. Working Modes And State

- working_modes: Claim assessment during design, planning and QA. Independent verification in Code Review for critical changes only. Combined PR assessment at handoff.
- effective_state_by_mode: A claim has direct, partial or absent support. Before a known failure a critical claim may await a preventive check. An observed failure opens a finding. Its critical correction needs an independent replay and checks of relevant side effects before resolution. A PR can be unassessed, need follow-up or have a supported conclusion for the identified base and head.
- visible_state_types: Observed result, coverage limit, failed check, independent check pending or completed, candidate and description assessed, changed or unavailable. Use words that distinguish a missing check from a negative result.
- effective_state_authority_by_mode: The requirement defines success and the actual observation defines coverage. The applicable finding and its current review evidence determine resolution. The aggregate comparison and applicable prerequisites determine the scope of a recommendation. Human approvals remain separate.
- primary_state_presentation_owner_by_mode: Design and plan review identify the assumption, Code Review shows support for a claim or the disposition of a finding, QA explains coverage and the handoff explains the combined result.

## 4. Activation, Blockers, Recovery And Transitions

- activation_paths: Review the impact when the change becomes inspectable. Assign only critical scope. For a known correction supply the original reproduction. For a new claim supply its requirement and counterexample. Compare the combined candidate when a PR conclusion is requested.
- blockers: An indirect assertion, missing independent reviewer, still reproducible issue, unknown revision, changed candidate or contradictory description prevents the corresponding positive conclusion.
- recovery_paths: Show the specific gap and one applicable next action. Observe the missing outcome, request a separate review, correct the failing behavior, retry an unavailable comparison, or reconcile the inaccurate description as appropriate. Retain prior evidence with its scope.
- relevant_state_transitions: A successful preventive check supports the claim without creating a finding. A counterexample that reveals failure opens one. A correction starts the targeted recheck on its own revision. Author tests alone leave it pending. Preserve unaffected evidence on unrelated edits. A changed candidate needs an updated overall assessment.

## 5. Proposed PRD Acceptance Criteria

- proposed_prd_acceptance_criteria: In the existing reports and handoff, make the following distinctions observable.

| Source passage | Priority and scenario | Observable outcome | Evidence to obtain |
|---|---|---|---|
| Decision clarity | A new critical rule has passing author tests and no known failure | Identify the unverified claim, candidate and next check. A successful preventive check shows the observation against the criterion without a fictitious finding. | Compare the pending and supported reports with the agent’s actual return. |
| Decision clarity | A counterexample exposes a mismatch between display and receipt | Show both observed values and the open finding. After correction distinguish a pending replay from a verified result on the corrected source. | Compare the finding and source before and after the corrective return. |
| Source visibility | A Run passed but the combined head changed | The handoff identifies the target, head and evidence still applicable. It identifies any claim whose support is stale. | Compare the handoff with the two candidate comparisons and references. |
| Permitted next action | Review capacity or comparison data is missing | A maintainer can tell whether to obtain a reviewer or retry the comparison. Neither action implies merge permission. | Exercise both recovery paths and inspect their stated reason and next action. |
| Calm information hierarchy | A correction and an unrelated test both pass | A reader can find the unresolved item and next step in the report text without interpreting test counts, color or internal codes. | Read the actual mixed-result report and locate the scope, decision and action. |
| Visible uncertainty | The closing question is readable but the rendered headings were never observed | QA identifies exactly which visible outcome remains unverified. A partial observation cannot support the complete claim. | Compare a question-only check and an actual rendering with the corresponding QA text. |

## 6. Decision Evidence

- blocking_reason: none
- open_product_questions: none blocking presentation. The PRD proposes one consequence-based threshold for prevention and correction. Retain AC-007 for low-risk changes.
- affected_outputs: Critical claim and finding status in Code Review, QA coverage and delivery handoff. No additional gate or report for routine edits.
- evidence: `.agdf/control/BRAND.md` (AGDF maintainer, AGDF-owned surfaces and communication, sha256:960aeb2f12e3e17fea2fb8309045c76fb7b4c6d037f6cd62d59ecbbcf204d6f9), declared in `.agdf/control/SOT_REGISTRY.md` line 19. The design priorities above apply to information and action clarity. UR §§3–5, BROWNFIELD_REVIEW.md and the two cited QA reports document the decision problem. Current quality.md Normalized Review Gaps supplies the open and resolved states and a single next action. UR specifies no preview. Existing written decisions suffice for this analysis.
- missing_evidence: none for drafting. Repository inspection only. No proposed interaction, user observation, independent verification or host behavior has been tested here.
- required_next_step: Map these proposed outcomes into the PRD. Reassess the affected criteria if the source changes.

## Revision Review

- review_basis: sha256:3ac0a6e6e296171f0e2190d54aa380727b40a7014ef693e63669b93bc30f2536
- assessment: The renewed Brownfield Review retains structured delivery and medium UX impact. The approved UR and proposed AC-004 and AC-007 use the existing report and decision owners. Show the check purpose, exact candidate, actual observation, limit and one next action. When one assignment covers both purposes, keep each outcome attributable.
- example: A missing receipt observation leaves the critical claim unsupported. A receipt showing 2 when 4 was required is an observed failure. A successful replay confirms the corrected receipt and display on the new revision. A routine spelling edit needs only its brief diff observation.
- conclusion: The distinction supports decision clarity and visible uncertainty under the declared brand source. Existing written surfaces suffice. This is a review of proposed behavior. Native execution and user observations remain untested.
