# PRD: Codex runtime-check status and reviewing a Run in the Companion

Status: draft
Gate: PRD
Gate approval: open
Based on: UR
Date: 2026-12-01
Owner: AGDF maintainer
Traceability contract: criteria-chain-v1

## 1. Product Scope

Report the selected AGDF runtime check's native trust and enablement when the Codex Companion also starts with the session. In the Companion, make an outstanding decision easy to reach, let readers switch to a revised UR, PRD or SD in their own time, and keep the event list readable at narrow widths. Across UR, PRD, SD and TP, reviewers can follow each document version and its true status in the Companion and chat, inspect proposed revisions, and approve a specific replacement once after seeing its downstream consequences.

## 2. UX Intent And Success

- ui_ux_impact: high
- ux_intent_definition: documents/UX_INTENT_DEFINITION.md, ready, based on the approved UR and Brownfield Review.
- primary_user_intent: Diagnose an installation and review the right Run and document while working in chat.
- success_signal: The reviewer can identify the runtime check's trust, find the actual decision, recover a missed draft notification and read a clipped event. They can identify what remains approved and what awaits a decision, read a complete candidate and see which later work would need attention.
- primary_decision_or_action: Select an available draft for reading or request a decision in chat. Only an explicit human decision approves the presented material. A request to edit an approved document opens the candidate for review while the prior approval stays in effect.

The existing screenshots showed wrapped event rows and a persistent update strip. In the existing open Companion the reviewer had a current draft, instructions, and an additional shortcut to a decision already displayed in chat. These observations informed AC-003 through AC-006. The user also showed an event list missing revision identity and a request to paste a technical reopening command. Those observations inform AC-007 through AC-010. The proposed behavior still requires implementation evidence.

## 3. Working Modes And Effective State

| working_mode | effective_state | visible_state_types | effective_state_authority | primary_state_presentation_owner |
|---|---|---|---|---|
| Installation diagnosis | Selected runtime check trusted, disabled, awaiting review or unverified | Verification and applicable guidance | Codex native metadata and existing AGDF consent rules | CLI |
| Reviewing a pending decision | Exact material presented in this chat, or matching delivery unavailable | Draft, reply instructions and conditional shortcut | Current Run decision and matching delivery evidence | Companion card and chat |
| Reading during a revision | Captured draft is current or a newer draft is available | Transient notice, persistent title link and readable document | Current Run document and the reader's captured version | Companion reader |
| Scanning events | Message fits or is clipped at this width | Timestamp, message and overflow cue | Original event text and actual rendered width | Companion event list |
| Reviewing a revision | Effective previous version and proposed replacement | Complete candidate, highlighted changes, actual consequences and two choices | Current approved source, exact candidate and its assessed impact in this Run | Chat review and Companion status |
| Following progress | Current activity, pending decision, recorded outcome or uncertainty | Document, readable version, localized event or current action | Actual activity and authoritative outcome for this Run and operation | Chat activity and Companion status/history |

## 4. Activation, Blockers, Recovery And Transitions

- activation_and_deactivation: Checking status reads native metadata. Opening or refreshing the Companion reads current state. Navigation, switching documents and approval are separate deliberate actions.
- blockers_and_visible_next_actions: Ambiguous hook evidence gives unverified status. Missing presentation evidence keeps the useful chat shortcut available. A failed document switch retains the earlier readable draft and the applicable recovery action.
- revision_review: Keep editing preserves the effective version. Approving the displayed replacement once applies the exact reviewed change and archives the prior version. When the proposal or its consequences become stale, show the current candidate before a new decision.
- recovery_paths: Retry status when host data becomes available, request the current decision explicitly in chat, or open the newer draft using the title link after its notification has gone.
- relevant_state_transitions: The same revision stays quiet on refresh. Each newly detected version of the open UR, PRD or SD can be announced. A deliberate successful switch clears the link to it. Resizing re-evaluates the overflow cue per event.

## 5. Acceptance Criteria

- criterion_id: AC-001
  - working_mode: Installation diagnosis
  - source_state: One valid runtime check, or a runtime check and Companion hook in either order.
  - trigger_action: Query Codex runtime-check status.
  - expected_effective_state: Use the native trust and enablement of the uniquely identified runtime check with existing consent rules.
  - visible_feedback: Trusted status is distinguished from confirmed session execution.
  - blocker_failure_behavior: Missing or ambiguous runtime identity gives unverified status.
  - recovery_next_action: Recheck when matching host evidence becomes available.
  - observable_success: A trusted enabled runtime check is recognized even when a trusted Companion hook is listed first. Older supported single-hook installations retain their verification result.
  - required_evidence: Both orderings, the legacy single-hook fixture, and a read-only comparison with local Codex CLI output.

- criterion_id: AC-002
  - working_mode: Installation diagnosis
  - source_state: The Companion hook is trusted. The runtime check is disabled, untrusted, changed, missing or ambiguous.
  - trigger_action: Read the CLI's verification and guidance.
  - expected_effective_state: A disabled trusted check is reported as disabled. Untrusted or modified status prompts review. Insufficient evidence stays unverified.
  - visible_feedback: The guidance describes the runtime check's actual state.
  - blocker_failure_behavior: Trust on the Companion cannot supply the missing or invalid runtime evidence.
  - recovery_next_action: Follow the corresponding native review, enablement or inspection guidance.
  - observable_success: Each fixture produces its expected state and the diagnostic performs a read-only observation.
  - required_evidence: Negative and ambiguous cases through the CLI status path.

- criterion_id: AC-003
  - working_mode: Reviewing a pending decision
  - source_state: The same Run and decision version are pending. Delivery in the relevant chat is confirmed or remains uncertain.
  - trigger_action: Open or refresh the Companion, or deliberately use its chat shortcut.
  - expected_effective_state: With current draft and instructions visible and matching chat presentation established, the redundant shortcut is absent. Where navigation is useful, offer “Entscheidung im Chat anzeigen”.
  - visible_feedback: The reply instructions identify the human decision. The optional shortcut describes its navigation effect.
  - blocker_failure_behavior: A stale, different or unverified delivery cannot hide a needed shortcut. Preserve existing stale-material safeguards.
  - recovery_next_action: One deliberate click requests the applicable decision in chat. The person can then review and respond.
  - observable_success: Opening and refreshing send zero requests. The available shortcut sends one navigation request. Gate approval requires an explicit decision.
  - required_evidence: Paired card/reader and message tests for matching, uncertain and revised decisions, plus a visible Companion walkthrough.

- criterion_id: AC-004
  - working_mode: Reading a UR, PRD or SD during chat
  - source_state: A user is partway through the currently open draft when a newer version becomes available.
  - trigger_action: Observe the update, miss the notice, then return to the reader.
  - expected_effective_state: A short notice from the top names the affected document. It disappears automatically after a few seconds. A compact “Neue Fassung öffnen” link stays beside the title until the latest version is displayed.
  - visible_feedback: The notice is quiet on refresh of the same version; a reader returning from chat can find the persistent link.
  - blocker_failure_behavior: Arrival and expiry of the notice preserve the opened text, scroll and keyboard focus. A failed switch keeps the previous text and a recovery path.
  - recovery_next_action: Activate the title link to open the latest available version of the same document in the selected Run.
  - observable_success: Each of UR, PRD and SD passes the missed-notice and successful-switch scenario. A further revision advances the offer to the newest applicable draft.
  - required_evidence: Timed reader tests across all three document types, repeated refresh, successive revisions, focus, scroll and a failed switch; visual inspection.

- criterion_id: AC-005
  - working_mode: Scanning Run events
  - source_state: The list contains short and long messages.
  - trigger_action: View and resize the Companion.
  - expected_effective_state: Each event has one timestamp in a fixed-width column and one line of message text.
  - visible_feedback: Only the last visible characters of an overflowing message fade at the right edge. Fully fitting text and the timestamp remain clear.
  - blocker_failure_behavior: Removing the overflow removes its fade; making the row narrower reinstates it where needed.
  - recovery_next_action: A clipped row offers access to the full text under AC-006.
  - observable_success: At a width where “Nutzeranforderungen erfasst” fits and “Freigabe angefragt für Nutzeranforderungen” overflows, only the longer text fades and the rows align.
  - required_evidence: Rendered browser layout at a mixed-fit width, then after widening and narrowing.

- criterion_id: AC-006
  - working_mode: Reading a clipped event
  - source_state: A long message is visibly clipped.
  - trigger_action: Click the message, focus it with the keyboard, or tap it.
  - expected_effective_state: Each method makes the complete original message readable.
  - visible_feedback: The revealed text belongs to the event that the person selected.
  - blocker_failure_behavior: Limited width or absence of hover preserves access to the complete message.
  - recovery_next_action: The person can continue reading the event list.
  - observable_success: Each of the three input methods reveals the full source string while the list remains scannable.
  - required_evidence: Browser interactions for mouse, keyboard and touch, with long text and adjacent rows.

- criterion_id: AC-007
  - working_mode: Reading the event history at any document gate
  - source_state: An initial draft and a later edit belong to the same Run and one of UR, PRD, SD or TP.
  - trigger_action: Record both versions, present the revised one, and later record its approval.
  - expected_effective_state: History keeps the distinct initial record, revision, request for approval and actual approval in their recorded order. Each refers to the document and a short, readable version that stays stable throughout its review.
  - visible_feedback: For example, “Produktanforderungen überarbeitet · Fassung 2” and “Freigabe angefragt für Produktanforderungen · Fassung 2” refer to the same version. A further edit has a distinguishable label, including when both edits happened in the same minute.
  - blocker_failure_behavior: Refresh, replay and events from a different Run cannot duplicate or relabel an entry. If an older record lacks reliable version information, keep it readable and communicate that limitation.
  - recovery_next_action: Use the full-text disclosure on a clipped row to read the full event and version.
  - observable_success: The reviewer can tell which version each recorded action applied to after a refresh, another edit or a switch between Runs.
  - required_evidence: Event sequences for all four document gates, including two edits in the same minute, replay, refresh, a historical event missing version information and a change of Run.

- criterion_id: AC-008
  - working_mode: Following work in Codex chat and the Companion
  - source_state: A document has an effective version and may have a proposed replacement. Work can be under way, awaiting a decision, complete or uncertain.
  - trigger_action: Begin work, present the candidate, record its outcome and begin the next activity.
  - expected_effective_state: Chat names the activity in progress. For a recorded outcome the chat and Companion use the same localized event text for this Run, operation and version. Status advances to the next activity while history keeps the earlier result.
  - visible_feedback: While a proposal is pending, readers can see which version still applies and which version awaits approval. Starting PRD drafting after UR approval identifies PRD drafting. A recorded PRD draft reports its own outcome.
  - blocker_failure_behavior: A stale label, retry, unrelated Run, rejection or uncertain result cannot be shown as another successful approval. An uncertain outcome is visibly uncertain.
  - recovery_next_action: On reconnect, display the applicable recorded state when it is available. Preserve uncertainty when evidence is missing.
  - observable_success: The same version and outcome appear in both surfaces. A fresh activity has its own status, and a completed approval appears once in history.
  - required_evidence: Compare chat activity and Companion in the real Codex host, including pending and effective versions, the UR-to-PRD transition, rejection, uncertainty and replay.

- criterion_id: AC-009
  - working_mode: Reviewing a proposed change to an approved UR, PRD, SD or TP
  - source_state: The selected source has a current approval. The reviewer has requested changes.
  - trigger_action: Show the complete candidate in chat, highlight its changes and explain what approval would archive and which existing documents, work or reviews it affects.
  - expected_effective_state: The candidate is available for inspection before any effective approval is changed. The user can approve this specific document or choose “Weiter bearbeiten”.
  - visible_feedback: The primary choice names the document under review. The previous approved and proposed versions are identifiable. If no dependent work exists, say so.
  - blocker_failure_behavior: Opening, dismissing or editing the proposal preserves existing approvals and working state. If the candidate or its consequences change, present the new review basis before accepting a decision.
  - recovery_next_action: Continue editing, then review the updated candidate with its own readable version and current impact.
  - observable_success: At each gate the reviewer can read the entire proposal, understand the differences and effects, and continue editing without a reopening confirmation, command, technical identifier or checksum.
  - required_evidence: Walkthrough of the four gate types showing exact candidates, highlighted changes, current effects, both actions and the unchanged effective approval after editing.

- criterion_id: AC-010
  - working_mode: Approving a revised source and following its consequences
  - source_state: The exact current candidate and its impact have been presented, and the previous version is still approved.
  - trigger_action: Deliberately approve the displayed version once.
  - expected_effective_state: Record the approval for that precise replacement, archive the superseded source and route the actual affected work for updating or reassessment. Earlier gates retain their approvals. Each affected later gate receives its own decision.
  - visible_feedback: A confirmed outcome identifies the approved version. A UR can affect PRD, SD and TP, a PRD can affect SD and TP, an SD can affect TP, and a TP can affect existing implementation, tests or quality reviews. Report only relevant consequences in the selected Run.
  - blocker_failure_behavior: An answer to a superseded proposal cannot approve another version. A retry or interrupted operation cannot produce a second approval or archive, approve a dependent gate or claim an unconfirmed outcome.
  - recovery_next_action: Reconcile the original operation after an interruption. If the reviewed basis changed, return to its current proposal for a fresh decision.
  - observable_success: For each of the four gates one deliberate choice suffices. The resulting approval, archive and dependent state agree. Earlier approvals remain effective, including in the TP case.
  - required_evidence: Compare the before/after state and event history for each gate, including no downstream work, existing dependent drafts or evidence, a stale reply, a retry and recovery after interruption.

## 6. Non-Goals

Global installation changes, changes to host permissions, new session-execution tracking, automatic approvals, a new document-version store and changes to other hosts are outside this scope.

## 7. Users And Roles

Codex users inspect their installation and review documents in chat and in the Companion. The reviewing person gives the applicable gate decision.

## 8. Constraints

Preserve the existing CLI field meanings and single-hook compatibility. Use current Run and document identity for decisions. Working files, approval presentations and formal revision archives retain their existing roles. AGDF brand source .agdf/control/BRAND.md (sha256:960aeb2f12e3e17fea2fb8309045c76fb7b4c6d037f6cd62d59ecbbcf204d6f9) applies as assessed in the UX analysis: source visibility and visible uncertainty inform AC-001/002/004, decision clarity and permitted next action inform AC-003/004, calm information hierarchy informs AC-004/005/006. Decision clarity, source visibility and visible uncertainty also govern AC-007 through AC-010. A Run revision or a timestamp alone is insufficient to identify a document version. The host owns the display of chat activity and Core owns the actual gate decisions.

## 9. Evidence Requirements

Record the changed build and local Codex CLI version for the native comparison. Record deterministic fixtures separately from native observations. Exercise actual browser widths, focus and touch input for layout-sensitive behavior. The user screenshots and the observed existing Companion establish the starting experience. They do not prove the revised behavior. At UR, PRD, SD and TP retain before/after decision, archive, dependent items, event and status evidence, including stale, rejected, repeated and uncertain operations.

## 10. Risks And Open Questions

SD must identify a reliable hook identity across supported native responses and bind any delivery evidence to the applicable Run, chat and decision. The UI must tolerate unavailable evidence and intervening revisions. The short notice duration and accessible full-text presentation are design choices within the approved behavior. SD must establish stable document-version evidence, integration with the supported host activity mechanism and recoverable revision approval bound to both the candidate and the reviewed impact.

## Approval Decisions

| Decision | Timing | Status | Resolution | Owner |
|---|---|---|---|---|
| Who approves, and when does the reader switch? | before_prd | resolved | The reviewer explicitly approves in chat and chooses when to open a newer draft. A navigation request, an update notice and a refresh cannot approve or switch it. | AGDF maintainer |
| What does a reviewer approve during a revision? | before_prd | resolved | One explicit choice approves the exact displayed replacement after review of its changes and downstream effects. Continuing to edit leaves current approvals in force. Each later gate makes its own decision. | AGDF maintainer |
| How will the version be labelled and incomplete operations reconciled? | later_sd | deferred | Design the readable label, evidence projection and recovery around the established source, revision and approval owners. Preserve historical uncertainty. | Solution Design owner |
| How are exact runtime identity, delivery evidence and visual timing realized? | later_sd | deferred | Design against existing native metadata and presentation owners, preserve the specified fallback, and choose a brief accessible notice duration. | Solution Design owner |

## 11. Next Step

Review this product scope and the ten acceptance criteria. PRD approval permits Solution Design.

## AGDF Approval Summary (de; source=en)

- Ziel: Bei UR, PRD, SD und TP sehen, welche Fassung gilt, welche geprüft wird und was eine Freigabe auslöst. Außerdem zeigt die CLI den Zustand des richtigen Startchecks.
- Umfang: Überarbeitungen und Freigaben im Chat, Status und Ereignisse im Begleiter sowie die Statusabfrage der Codex-CLI. Als Nachweise dienen der tatsächliche Verlauf im Codex-Chat, der Begleiter, die gespeicherten Entscheidungen und die lokale CLI.
- AC-007: Die Ereignisliste unterscheidet Erstfassung, Überarbeitung, Freigabeanfrage und Freigabe. „Produktanforderungen überarbeitet · Fassung 2“ und die anschließende Anfrage bleiben derselben Fassung zugeordnet, auch nach einer weiteren Änderung.
- AC-008: Chat und Begleiter zeigen, welche Fassung gilt und welche auf Freigabe wartet. Beide benennen ein erfasstes Ergebnis gleich. Beginnt das PRD, wechselt die Statusanzeige zur PRD-Arbeit. Wiederholungen erzeugen keinen zweiten Erfolg, unklare Ergebnisse bleiben erkennbar.
- AC-009: An allen vier Gates zeigt der Chat zuerst die vollständige vorgeschlagene Fassung, hebt Änderungen hervor und nennt betroffene Folgearbeiten. „Weiter bearbeiten“ lässt die bisherige Freigabe bestehen.
- AC-010: Eine bewusste Freigabe bestätigt genau die gezeigte Fassung und archiviert den Vorgänger. Bei einem geänderten PRD können etwa SD und TP erneut zu prüfen sein. Jedes Folge-Gate erhält seine eigene Entscheidung. Eine veraltete Antwort oder eine Wiederholung kann keine weitere Fassung freigeben.
- AC-001: Die CLI erkennt den freigegebenen Runtime-Check bei einem oder zwei Start-Hooks in beiden Reihenfolgen. Die tatsächliche Ausführung bleibt eine eigene Aussage.
- AC-002: Ist der Runtime-Check deaktiviert, ungeprüft, verändert oder mehrdeutig, zeigt die CLI den passenden Status. Die Freigabe des Companions zählt nur für dessen eigenen Hook.
- AC-003: Sind Entwurf und Antwort-Hinweis sichtbar und liegt dieselbe Entscheidung in diesem Chat vor, entfällt der zusätzliche Button. Wo er gebraucht wird, heißt er „Entscheidung im Chat anzeigen“. Nur der bewusste Klick fordert die Entscheidung an.
- AC-004: Bei einer neuen UR-, PRD- oder SD-Fassung erscheint einmal kurz ein Hinweis oben. Leseposition und Fokus bleiben erhalten. „Neue Fassung öffnen“ bleibt am Titel erreichbar, bis die neueste Fassung geöffnet ist.
- AC-005: Jede Ereigniszeile hat eine feste Uhrzeitspalte. Nur tatsächlich abgeschnittener Text läuft rechts weich aus. Beim Verbreitern oder Verengen passt sich der Verlauf an.
- AC-006: Per Klick, Tastaturfokus oder Antippen lässt sich die vollständige Meldung des gewählten Ereignisses lesen.
- Entscheidungen: Beim Überarbeiten genügt eine Freigabe nach Sichtung der vollständigen Fassung und ihrer Folgen. Das Lösungsdesign klärt die technische Zuordnung der Fassungen und Host-Nachweise sowie die Wiederaufnahme nach einem Abbruch.