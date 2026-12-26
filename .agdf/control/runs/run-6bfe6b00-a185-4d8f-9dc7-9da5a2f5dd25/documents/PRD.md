# PRD: Independent verification of critical changes across a pull request

Status: draft
Gate: PRD
Gate approval: open
Based on: UR
Date: 2026-12-24
Owner: AGDF maintainers
Traceability contract: criteria-chain-v1

## 1. Product Scope

Before recommending a merge, AGDF must show which critical claims a separate agent challenged on the actual change, what the agent observed after any correction and which risks remain for the combined PR. Use `independent-verification` in Code Review only for critical changes. The same threshold applies before a defect is known and after a correction. Existing delivery paths and approval responsibilities remain in force.

A change is **critical** when a credible failure could break an acceptance criterion, lose or alter protected data, prevent recovery, misrepresent a decision or permission, or cause an incorrect QA or merge conclusion. This includes changing decisive evidence for such an outcome, even a single assertion. Name the affected requirement and plausible consequence. For an understood change without such an effect, follow AC-007. If impact is unclear, inspect the specific dependency first. An unresolved risk remains visible and cannot justify a positive conclusion or automatic delegation.

The four defects reviewed in PR #101 are controls for this change in review practice. A regression test may demonstrate corrected behavior while the finding still lacks independent review.

## 2. UX Intent And Success

- ui_ux_impact: medium
- ux_intent_definition: ready, [UX Intent Definition](UX_INTENT_DEFINITION.md) §§2–6, following [Brownfield Review](BROWNFIELD_REVIEW.md).
- primary_user_intent: Determine whether to proceed with a specific PR and see the next useful action if the evidence falls short.
- success_signal: A maintainer can identify the claim, result, reviewed change and reviewer, see the limits and tell whether the conclusion covers the combined PR.
- primary_decision_or_action: Inspect the relevant evidence and act on the stated gap, or consider the supported recommendation under the existing approval rules.

Design basis: `.agdf/control/BRAND.md` (AGDF maintainer, AGDF-owned surfaces and communication, sha256:960aeb2f12e3e17fea2fb8309045c76fb7b4c6d037f6cd62d59ecbbcf204d6f9), declared in `.agdf/control/SOT_REGISTRY.md` line 19. Decision clarity and Calm information hierarchy apply to the Code Review report. Source visibility and Visible uncertainty apply to QA and the combined review. Permitted next action applies whenever progress is blocked. State the outcome, reason and next action in words before incidental detail. No preview was requested or used.

## 3. Working Modes And Effective State

| working_mode | effective_state | visible_state_types | effective_state_authority | primary_state_presentation_owner |
|---|---|---|---|---|
| Claim assessment | A claim has direct, partial, missing or contradictory evidence | Assumption, counterexample, expected and observed outcomes, missing proof | Approved requirement and observations under the applicable conditions | Design and plan review for intended checks, QA report for observed coverage |
| Independent verification | A critical claim awaits verification, is supported or has failed. An existing finding is open or resolved. | Preventive check pending, observed failure, corrective check pending or verified outcome | Approved requirement, exact change, independent observations and applicable finding | Code Review report |
| Combined PR review | A recommendation is unsupported or supported for a particular comparison | No PR assessed, review incomplete, candidate changed, contradiction, or reviewed candidate with stated limits | Actual target and head, combined changes, current description and relevant review results | Delivery handoff |

## 4. Activation, Blockers, Recovery And Transitions

- activation_and_deactivation: Start at an affected claim, a proposed correction or a requested PR conclusion. Stop collecting evidence when the applicable claim is supported and required checks are complete. Without a PR, a local handoff can proceed under existing rules without a merge recommendation.
- blockers_and_visible_next_actions: State which claim failed or lacks proof and give one executable next action for each open finding. Distinguish correction work from a missing review. Use the existing route for the gap.
- recovery_paths: Obtain a direct observation, get an independent assessment, correct the failed behavior or reconcile the description according to the cause. If comparison data is temporarily unavailable, name the affected target and offer a retry. Preserve earlier evidence with its limits.
- relevant_state_transitions: A critical candidate needs a preventive check even with green author tests. A demonstrated failure opens a finding. Its correction needs a fresh check before resolution. A relevant later change withdraws only the affected conclusion. Preserve applicable evidence and historical decisions.

## 5. Acceptance Criteria

- criterion_id: AC-001
  - working_mode: Claim assessment
  - source_state: A design relies on a consequential assumption.
  - trigger_action: In design and task plan review, compare each critical assumption with the approved requirement and try a concrete counterexample.
  - expected_effective_state: Each has an expected result derived from the requirement and a planned check capable of disproving the assumption.
  - visible_feedback: Identify the requirement, consequence, counterexample and decisive observation.
  - blocker_failure_behavior: Restating the implementation or listing only a positive example leaves a gap.
  - recovery_next_action: Route the missing decision or check to the earliest affected existing owner.
  - observable_success: A plan accepting a valid index prefix as proof of the whole index is challenged with a contradictory later entry.
  - required_evidence: Compare a plan missing the challenge with the reviewed plan and its requirement reference.

- criterion_id: AC-002
  - working_mode: Claim assessment
  - source_state: Two failure states can interact or recovery itself can be interrupted.
  - trigger_action: Plan and exercise the relevant sequence through failure, interrupted recovery and a subsequent attempt. Compare persisted state and unintended effects.
  - expected_effective_state: Valid recovery remains possible. Ambiguous ownership preserves all affected data.
  - visible_feedback: Identify each interruption, retry outcome, protected state and any residue.
  - blocker_failure_behavior: Separate successful tests of each event leave the combined case unverified.
  - recovery_next_action: Exercise the missing sequence or document an adequate alternative and its limits under the quality contract.
  - observable_success: Cases A and B below expose both a stuck retry and unsafe cleanup while allowing a real partial write to recover.
  - required_evidence: Before and after observations of the Run, staged files and subsequent operation for the relevant attempts.

- criterion_id: AC-003
  - working_mode: Claim assessment
  - source_state: Tests pass for an outcome with multiple user-visible or persisted effects.
  - trigger_action: In QA, map each critical assertion to the promised result and compare what the test actually observed.
  - expected_effective_state: Only observations covering the claimed effects support the full conclusion.
  - visible_feedback: For each claim name the assertion, result, applicable revision, environment and any unverified part.
  - blocker_failure_behavior: A readable question cannot prove rendered headings. A displayed number cannot prove the receipt. An uncovered required outcome remains a gap.
  - recovery_next_action: Obtain evidence at the missing boundary and reassess that claim.
  - observable_success: Cases C and D below distinguish indirect evidence from the promised result even when existing tests are green.
  - required_evidence: Compare the incomplete and complete QA statements with actual display, receipt and rendered heading observations.

- criterion_id: AC-004
  - working_mode: Independent verification
  - source_state: A critical change is ready for review, with or without a known defect.
  - trigger_action: Code Review assigns `independent-verification` to a separate agent on the exact candidate. Preventively, challenge a critical new or changed claim with a requirement-derived counterexample before a positive review. Correctively, replay the original failure on the corrected candidate before closing its finding. Check the relevant neighboring effects in both cases.
  - expected_effective_state: Only a current, independent observation covering the claim and relevant side effects can support a positive review, technical pass or merge recommendation. Verification is necessary but does not replace other required checks. A correction also needs evidence that the original failure is addressed. One assignment may cover both purposes on the same candidate if each result is explicit.
  - visible_feedback: Identify the critical effect, purpose, criterion or finding, contributors, assignment, agent, source, expected and actual outcomes, side effects, limits and next action.
  - blocker_failure_behavior: Missing or conflicted agents, self-review, human review alone, passing CI alone, stale sources or inconclusive evidence leave the claim unsupported and any finding open. Record an observed failure separately from missing proof.
  - recovery_next_action: Obtain the missing independent check or correct the observed failure and reassign the affected scope on the new revision. A prior preventive result cannot verify a later correction.
  - observable_success: Before a defect is reported, the agent challenges case C and compares display with receipt. A mismatch opens a finding. After correction, the agent repeats the sequence and verifies both outcomes before resolution. A successful preventive check alone needs no finding.
  - required_evidence: Compare a clean preventive check, a discovered failure and the corrective replay. Inspect assignments and actual returns for eligible, missing or conflicted reviewers and stale results. Show one bounded assignment covering overlapping risks and distinct results.

- criterion_id: AC-005
  - working_mode: Combined PR review
  - source_state: One or more Runs contribute to a PR, potentially with additional changes.
  - trigger_action: At closeout compare the entire PR against its actual target. Identify the target branch, base revision, head revision, contributing scopes and interactions across them. Include changes outside individual Run diffs.
  - expected_effective_state: The overall conclusion applies only to that comparison. After head or base movement, review the new comparison, reassess affected claims and explain why any reused evidence still applies.
  - visible_feedback: Identify the reviewed pair, critical interactions, retained evidence, open risks and what needs another check.
  - blocker_failure_behavior: Unknown scope, an unavailable comparison or stale relevant evidence leaves the combined recommendation unsupported. Individual passes cannot establish the aggregate result.
  - recovery_next_action: Retry the comparison when available or review the affected changes against the current pair.
  - observable_success: Two passing Runs with a failing interaction do not yield a clean recommendation. A later relevant edit requires renewed review of affected critical claims. An unrelated edit retains valid proof after scope comparison.
  - required_evidence: Compare the combined review with both Run scopes and actual changes, then inspect results after relevant head movement, unrelated movement, changed target and unavailable data.

- criterion_id: AC-006
  - working_mode: Combined PR review
  - source_state: A PR description makes a claim about the candidate, tests or known limits.
  - trigger_action: Check each consequential statement against actual behavior, test coverage and limitations, including after description-only changes.
  - expected_effective_state: A recommendation requires a current, consistent description and the other applicable prerequisites.
  - visible_feedback: Quote or identify the conflicting claim, the observed behavior and its consequence.
  - blocker_failure_behavior: A contradiction or an unavailable description prevents a clean recommendation even with unchanged green checks.
  - recovery_next_action: Reconcile the description with the verified result and check the current text again. A real behavior defect follows its existing correction route.
  - observable_success: A promise to write when `ino = 0` is flagged. The corrected account describes explicit refusal and no temporary files. Rechecking it clears only that discrepancy.
  - required_evidence: Compare the original and corrected statements with the observed refusal, unchanged destination and cleanup. Inspect both handoff results at the same head.

- criterion_id: AC-007
  - working_mode: Claim assessment, independent verification and combined PR review
  - source_state: A change appears to have limited impact, either alone or alongside a critical change.
  - trigger_action: Inspect the diff and affected dependencies. Identify the smallest check that can establish the intended result. Reuse applicable evidence before running anything new.
  - expected_effective_state: For a low-risk edit, stop once the intended result is confirmed and no relevant gap or contradiction remains. The edit alone triggers no second agent, extra regression suite or repeat at the next gate. Existing mandatory checks and PR comparison still apply.
  - visible_feedback: A brief note in the existing review suffices. Identify the effect and the check or evidence that covers it. Give the specific reason for any expansion.
  - blocker_failure_behavior: A failed check, changed dependency, missing evidence, contradiction or unclear impact calls for investigation of the affected area only. Keep an unresolved gap visible. A new revision alone does not invalidate unrelated evidence.
  - recovery_next_action: Investigate only the concrete uncertainty. Apply AC-004 only when the change is critical under §1. In a mixed diff, restrict the assignment to that part and its plausible interactions.
  - observable_success: A spelling fix with unchanged meaning needs only diff inspection. For a corrected noncritical documentation link, checking its destination suffices. Neither triggers an extra agent or suite. Changing a decisive test assertion is critical even if equally small.
  - required_evidence: Compare actual checks and agent assignments for the spelling fix, link correction and changed assertion. Include a mixed change and an uncertain dependency. Show that extra work addressed a concrete risk and stopped when covered.

## 6. Non-Goals

No additional general gate, mandatory full-suite rerun on each change, second approval authority, new automatic agent provisioning, Git operation or publication. No retrospective change to the four fixes, Run decisions or 0.33.1. Release stability and release selection for 0.34.0 remain separate.

## 7. Users And Roles

The author identifies the intended change and, for a correction, the original reproduction. Code Review classifies the effect and assigns only critical work to a different agent. The reviewer must have contributed neither to the change nor to its decisive supporting evidence. The agent that discovered the defect may recheck the correction if still independent.

The review agent derives the expected outcome from the approved requirement and inspects the actual diff. It tries the most relevant counterexample for prevention or repeats the failure for correction, then checks the specific neighboring behavior at risk. The replay exception in §9 requires independent assessment of the alternative and its limits. The agent returns observations to Code Review and leaves repairs to the author. Changing the author’s role label cannot establish independence.

For example, the author might check only the displayed version. The agent challenges the assumption that display and receipt agree. If the screen shows 4 and the receipt says 2, the agent reports the mismatch even when every author test passed. After a correction it checks the corrected revision for the same failure.

Human review can supplement the agent’s assessment. The assignment and report document the division of work without authenticating identity. The review agent has no authority to grant human approval, merge or release.

QA assesses coverage. The maintainer considers the current PR conclusion and retains all existing decisions. Users depend on preservation of their data and accurate presentation of decisions.

## 8. Constraints

Use the existing quality contract, finding classifications and routes. Preserve the finding identity, concrete evidence and one actionable next step per open issue. Existing deviation rules remain separate. Accepting a deviation cannot resolve a finding or convert it to a technical pass. Scope review to relevant effects and honor mandatory checks and human approvals. Preserve historical records and source boundaries between Runs.

## 9. Evidence Requirements

Use [UR §5](UR.md) and its four review links to evaluate the evidence at `f04be157` and `781a87325`. For each case, demonstrate why the earlier passing evidence falls short and which observation establishes the corrected outcome. Separate actual replay from cited historical results. If replay is impractical or unsafe, retain a specific reason and adequate alternative with visible limits. Never infer independent review from a test result.

| Case | Insufficient evidence | Decisive observation |
|---|---|---|
| A — rollback | Testing process exit and cleanup failure separately | Interrupt after linking the ownership witness, fail cleanup once with `EBUSY`, then retry. Recovery succeeds, staging is cleared, the Run remains unchanged and the original operation can be applied again. |
| B — archive ownership | Inspecting only a valid prefix or treating an empty witness as proof | Contradictory identities after a valid index prefix and a lone unrecorded witness each stop cleanup with nothing deleted. Compare the entire tree and Run. A genuine partial write remains recoverable. |
| C — version | Checking a normal sequence or only the heading | Show 2 and 3, damage record 3 and return to content 2. Display and approval receipt both report 4. Presenting that version again retains 4. |
| D — rendering | Reading only the closing question or source Markdown | Break the page inside fenced code in a numbered list. The actual Markdown renderer exposes both follow-up and approval headings as headings outside code. |

Use the [correction review](../../run-7e61e932-2149-45a7-af71-bb392d66472e/documents/CODE_REVIEW.md) and its cited tests as historical evidence with the stated self-review limit. For `ino = 0`, compare `packages/core/test/run-lock-test.js` with the unsupported write claim and the explicit `AGDF_FILE_IDENTITY_UNAVAILABLE` refusal. Keep simulated filesystem evidence separate from native-host results.

Design basis: `.agdf/control/BRAND.md` (AGDF maintainer, AGDF-owned surfaces and communication, sha256:960aeb2f12e3e17fea2fb8309045c76fb7b4c6d037f6cd62d59ecbbcf204d6f9), declared in `.agdf/control/SOT_REGISTRY.md` line 19. Inspect actual reports and handoffs against their recorded evidence. Check Decision clarity and Calm information hierarchy for AC-004, Source visibility and Visible uncertainty for AC-001, AC-002, AC-003, AC-005 and AC-007, and Permitted next action for AC-004 through AC-006. Text must identify the outcome and action without relying on color or technical codes. Reassess affected criteria if that source changes. The UX analysis inspected records only. No user trial or implementation result is claimed.

## 10. Risks And Open Questions

Review capacity can delay resolution. Keep other work and valid evidence usable. A separate agent may share the author’s assumptions. Require a traceable assessment of the specific change. A combined change may affect an assumption outside edited lines. Investigate the specific uncertainty before expanding the check. The design and test planning choices below remain with their existing owners.

## Approval Decisions

| Decision | Timing | Status | Resolution | Owner |
|---|---|---|---|---|
| When does independent verification apply? | before_prd | resolved | Only critical changes under §1 trigger `independent-verification`. Challenge new or changed claims preventively and recheck corrections against the original failure. Combine overlapping checks on the same candidate. | AGDF maintainers |
| What happens without that review? | before_prd | resolved | Keep the critical claim unsupported and any finding open. Identify the missing check. Withhold a positive review, technical pass and clean merge recommendation until the evidence is adequate. | AGDF maintainers |
| What survives a candidate change? | before_prd | resolved | Reassess the combined comparison, changed claims and description. Retain applicable observations. Stop discretionary testing of a low-risk edit at the smallest sufficient check. Keep mandatory checks. | AGDF maintainers |
| How do existing review and handoff owners establish completeness? | later_sd | deferred | Map checkable facts and reviewer judgment to existing owners and explain compatibility with earlier records. | Solution Design owner |
| How are the comparison scenarios executed? | later_tp | deferred | Choose the smallest reproducible checks and evidence for the criteria and reference pairs. | Task Plan owner |

## 11. Next Step

Present the proposal for `Approval: PRD`. Approval adopts this scope and these criteria for Solution Design. Implementation and release require their own applicable decisions.

## AGDF Approval Summary (de; source=en)

- Ziel: Kritische Fehler vor dem Merge aufdecken und nach einer Korrektur überprüfen, ob der Fehler und seine relevanten Nebenwirkungen behoben sind.
- Umfang: Die bestehenden Prüfungen vom Entwurf bis zur Übergabe schärfen. Die vier Fälle aus MR #101 dienen als Maßstab. Kein neues Gate, keine Änderung an 0.33.1 und kein pauschaler Kompletttest.
- AC-001: Für jede folgenreiche Annahme prüfen Entwurf und Aufgabenplan ein Gegenbeispiel anhand der Anforderung.
- AC-002: Nach Abbruch und einmaligem `EBUSY` muss der nächste Wiederherstellungsversuch gelingen. Widersprüchliche Archivdaten dürfen keine Löschung auslösen. Ein unvollständiger Schreibvorgang bleibt behebbar.
- AC-003: QA prüft das tatsächliche Ergebnis. Anzeige und Freigabebeleg müssen beide Version 4 zeigen. Nach dem Seitenumbruch müssen beide Überschriften außerhalb des Codeblocks erscheinen.
- AC-004: Nur bei einer kritischen Änderung beauftragt `code-review` einen unabhängigen Agenten mit `independent-verification`. Präventiv prüft er ein Gegenbeispiel zur Anforderung, auch ohne bekannten Fehler. Korrektiv wiederholt er den ursprünglichen Fehlerfall am korrigierten Stand. In beiden Fällen prüft er betroffene Nebenwirkungen. Er darf weder an der Änderung noch an ihrem entscheidenden Nachweis mitgewirkt haben.
- AC-005: Den gesamten MR über alle Runs gegen den tatsächlichen Zielbranch prüfen. Ändert sich einer der beiden Stände, die betroffenen Aussagen neu bewerten.
- AC-006: Die MR-Beschreibung mit Verhalten, Tests und Grenzen abgleichen. Bei `ino = 0` verweigert AGDF das Schreiben und hinterlässt keine temporären Dateien. Ein gegenteiliges Versprechen verhindert die Merge-Empfehlung.
- AC-007: Bei unkritischen Änderungen genügt der kleinste aussagekräftige Check. Bei einem Tippfehler ohne Bedeutungsänderung reicht der Diff, bei einem korrigierten Doku-Link die Prüfung des Ziels. Danach ist Schluss. Nur ein konkretes Risiko rechtfertigt weitere Tests. Pflichtprüfungen bleiben bestehen.
- Entscheidungen: Maßgeblich sind mögliche Folgen für Akzeptanzkriterien, Daten, Wiederherstellung, Entscheidungen, Berechtigungen oder tragende QA- und Merge-Nachweise. Ein Auftrag kann beide Zwecke am selben Stand abdecken, wenn die Ergebnisse einzeln belegt sind. Fehlt der Nachweis, bleiben die betroffene Aussage unbelegt und ein vorhandener Befund offen.
