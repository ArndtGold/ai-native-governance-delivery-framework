# PRD: Resume a Run from the Codex Companion without duplicate work

Status: draft
Gate: PRD
Gate approval: open
Based on: UR
Date: 2026-11-19
Owner: AGDF
Traceability contract: criteria-chain-v1

## 1. Product Scope

When the selected Codex Run is ready, the Companion offers Run fortsetzen under the next step. One click starts an appropriate Codex turn in the chat for that project and Run. A Run with existing work or an unconfirmed prior handoff receives zero additional work requests. The card explains the applicable state and offers its valid action.

## 2. UX Intent And Success

- ui_ux_impact: high
- ux_intent_definition: UX_INTENT_DEFINITION.md, ready.
- primary_user_intent: Start the next permitted step of the Run shown in the Companion without composing instructions or starting the same work twice.
- success_signal: The ready Run starts with one click. The card visibly distinguishes running, unconfirmed handoff and human review, even if the user opens another chat.
- primary_decision_or_action: Run fortsetzen, Zum laufenden Chat where reachable, or Freigabe prüfen as justified by the current state.

The accepted mock supplies placement and the ready, running and pending patterns. The retained reference is evidence/previews/run-fortsetzen-v1/index.html, SHA-256 1bfde04999f82850bd568f0f4350b00b2c152923d662a8c826b07d67d34b8d43. The user adopted it for implementation and explicitly required direct Codex start with no second request in either conflict state. Agent inspection reopened the mock and exercised all three choices. The mock illustrates AC-001 through AC-003; the actual parallel-start and stale/decision cases require product verification under AC-004 and AC-005. The UX analysis retains the AGDF brand source mapping and its provenance.

## 3. Working Modes And Effective State

| working_mode | effective_state | visible_state_types | effective_state_authority | primary_state_presentation_owner |
|---|---|---|---|---|
| Ready | Current selected Run can start work | Next step and Run fortsetzen | Current AGDF evaluation and confirmed start availability | Codex Companion |
| Running | Existing work for this project and Run is in progress | Working sentence and existing chat link when verified reachable | Valid current evidence of an admitted Run continuation | Codex Companion and running chat |
| Handoff unconfirmed | Original attempt remains unresolved | Awaiting confirmation and original-attempt check | Known disposition of the original handoff | Codex Companion |
| Human decision | The next action requires deliberate user review | Freigabe prüfen and current decision material | AGDF current decision state and human decision owner | Existing decision surface in Codex |
| Stale or unavailable | Current eligibility cannot be established | Refresh or reopening direction and current status once verified | Fresh AGDF state and current host capability | Codex Companion |

## 4. Activation, Blockers, Recovery And Transitions

- activation_and_deactivation: A deliberate click requests a single continuation for the Run displayed by the Companion. The action is available only for the next eligible Run action. The current Run and action are checked before proceeding.
- blockers_and_visible_next_actions: Existing work directs the user to the existing chat when available. An unconfirmed original handoff remains visible with no new start. A stale or unavailable view shows the recovery direction. The established decision flow handles user review.
- recovery_paths: Reconcile the original request on uncertain delivery, including after reopen. If delivery is definitively shown to have failed to start, recheck the latest state and enable a deliberate retry when eligible.
- relevant_state_transitions: Ready to a single pending handoff, pending to confirmed work or confirmed non-start, running to the next permitted state, stale to refreshed, and a human decision to its existing presentation. Competing views converge on the admitted work or pending attempt.

## 5. Acceptance Criteria

- criterion_id: AC-001
  - working_mode: Ready for Codex
  - source_state: The selected Run is current and free and Codex can receive the continuation
  - trigger_action: Click Run fortsetzen once
  - expected_effective_state: One request starts Codex for that project and Run with the current permitted next step
  - visible_feedback: Run fortsetzen is directly below the next step. During admission and delivery the card reports the handoff.
  - blocker_failure_behavior: Missing host capability or unavailable fresh state leaves the request unstarted and shows the available recovery.
  - recovery_next_action: The user uses the Companion action without typing a prompt.
  - observable_success: One actual Codex turn for the exact selected Run begins with one click and takes the current permitted step.
  - required_evidence: Native Codex evidence from button to receiving turn and correct Run binding; narrow card view.

- criterion_id: AC-002
  - working_mode: Already running
  - source_state: Codex work for the selected Run is active, including in another Codex chat
  - trigger_action: Open the card or attempt to continue using a view that became out of date
  - expected_effective_state: The existing work remains the only admitted work for the Run
  - visible_feedback: The Companion states that Codex is already working on the Run. It offers Zum laufenden Chat when that conversation is reachable.
  - blocker_failure_behavior: When navigation is unavailable, the working status remains visible with zero new work requests.
  - recovery_next_action: Open the existing conversation when reachable.
  - observable_success: No new work request is sent while work is active. The navigation action, when offered, opens the existing conversation.
  - required_evidence: Two Codex chats for one Run, observed request and turn counts, and a supported navigation verification.

- criterion_id: AC-003
  - working_mode: Confirmation outstanding
  - source_state: There is an original continuation whose delivery or start is unconfirmed
  - trigger_action: Inspect or reopen the card, or repeat the action from another view
  - expected_effective_state: The original attempt stays pending until reliable evidence establishes its outcome
  - visible_feedback: The card shows Die Bestätigung von Codex steht noch aus and tells the user the original handoff is being checked.
  - blocker_failure_behavior: A timeout, lost reply or reconnect keeps the original attempt pending. A new deliberate attempt is available only after definitive non-start and a fresh eligibility check.
  - recovery_next_action: Recover the original attempt and show running, completed or ready as supported by its confirmed result.
  - observable_success: Across reconnects and unknown responses the Run receives zero extra work requests; a proven non-start can be retried deliberately.
  - required_evidence: Fault scenarios for successful-but-unacknowledged send, definitive non-start, reopen, and reconciliation of the original attempt.

- criterion_id: AC-004
  - working_mode: Competing starts
  - source_state: Two views or supported Codex continuation paths are about to start the same project and Run
  - trigger_action: Double-click or request continuation from competing chats
  - expected_effective_state: At most one start for the selected Run is admitted before any new chat request is issued
  - visible_feedback: The competing view shows the existing handoff or active work state.
  - blocker_failure_behavior: Missing activity data is insufficient to conclude that the Run is free. Repeated requests do not send new work while the original disposition is unresolved.
  - recovery_next_action: Wait for the current work or original handoff and show the resulting state.
  - observable_success: Concurrent requests for one Run yield at most one accepted start. Independent eligible Runs can be evaluated on their own.
  - required_evidence: Concurrent execution and outbound request-count tests for repeated clicks, two chats, and existing supported chat continuation.

- criterion_id: AC-005
  - working_mode: Human decision or changed Run
  - source_state: The Run is awaiting the user's decision or its revision or permissible next step changed
  - trigger_action: Open the affected card or click an action from the older view
  - expected_effective_state: The current evaluation governs the presented action; only a separate deliberate decision supplies approval
  - visible_feedback: Show Freigabe prüfen when the user is needed. If the view went stale, show the refreshed step and action.
  - blocker_failure_behavior: A click tied to an older step does not start that step or silently switch to a different operation.
  - recovery_next_action: Review the existing decision or deliberately select the refreshed action.
  - observable_success: The user sees the current applicable decision; neither normalization nor continuation records approval on the user's behalf.
  - required_evidence: Current/old revision and decision tests with unchanged approval receipts until a deliberate approval.

## 6. Non-Goals

The scope is local Codex Companion continuation. Background scheduling, other hosts and changes to approval authority are outside scope.

## 7. Users And Roles

People using the Codex Companion for open AGDF Runs. Codex performs eligible agent work. The user reviews and decides when a human gate requires it.

## 8. Constraints

Use the canonical project and Run identity and the current permitted operation. The conflict boundary is per project and Run across supported Codex paths, including different chats. Preserve the original handoff identity during uncertainty. An activity observation may help present state. Work start requires its own verified availability.

## 9. Evidence Requirements

Inspect the card in all affected states including a narrow view. Exercise actual Codex handoff and inspect the destination Run and count of turns. Count requests across simultaneous interactions, prior work, uncertain sends and recovery across reopen. A simulated mock demonstrates placement and behavior intent. Native integration evidence is required for real Codex turn start and any promised direct navigation. Verify that stale selections and human decisions cannot cause an unauthorized transition.

## 10. Risks And Open Questions

SD must resolve the supported sources for positive start and non-start determination, the shared owner across Codex paths, and the evidence needed to open another chat. Navigation appears only with confirmed reachability. If the host cannot prove original delivery, the pending state must preserve the uncertainty and prevent duplicate work.

## Approval Decisions

| Decision | Timing | Status | Resolution | Owner |
|---|---|---|---|---|
| Direct action and conflict behavior | before_prd | resolved | Adopt the confirmed mock. A deliberate click starts the selected Run in Codex. Already running and unconfirmed handoff states admit zero additional work requests. | AGDF |
| Same-Run conflicts and human decisions | before_prd | resolved | Coordinate supported Codex work for the same project and Run across views. Offer verified navigation to active work, or the existing decision review when user input is required. | AGDF |
| Durable admission and host outcome evidence | later_sd | open | Verify native capabilities and select the shared owner, original-attempt recovery and compatibility path. | AGDF Core and Codex integration |

## 11. Next Step

Review this PRD and approve with `Approval: PRD`.

## AGDF Approval Summary (de; source=en)

- Ziel: „Run fortsetzen“ startet Codex direkt für den angezeigten Run. Ein Klick genügt.
- Umfang: Die Aktion und die Konfliktzustände aus dem bestätigten Mock gelten für denselben Run auch über mehrere unterstützte Codex-Chats hinweg.
- Entscheidungen: AGDF prüft den aktuellen Run vor dem Start. Bei laufender Arbeit oder offener Übergabe bleibt es beim ursprünglichen Auftrag. Die technische Zuständigkeit und die Nachweise für einen Start werden im Lösungsdesign festgelegt.
- AC-001: Ein Klick unter dem nächsten Schritt startet genau einen Codex-Turn für den angezeigten Run.
- AC-002: Bei laufender Arbeit zeigt der Begleiter den Status und bietet „Zum laufenden Chat“ an, wenn er ihn öffnen kann. Es geht kein weiterer Auftrag an Codex.
- AC-003: Bei offener Bestätigung prüft der Begleiter die ursprüngliche Übergabe. Auch nach erneutem Öffnen wird kein weiterer Auftrag gesendet. Ein erneuter Versuch ist erst möglich, wenn der ausgebliebene Start bestätigt und der Run erneut geprüft wurde.
- AC-004: Auch bei gleichzeitigen Klicks oder Fortsetzungen aus verschiedenen Chats wird für denselben Run höchstens ein Start zugelassen.
- AC-005: Hat sich der Run geändert, zeigt der Begleiter die aktuelle Aktion. Wenn du entscheiden musst, öffnet „Freigabe prüfen“ die bestehende Entscheidung zur Prüfung.
