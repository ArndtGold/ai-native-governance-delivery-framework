# UX Intent Definition: Diagnosing the runtime check and reviewing a Run in Codex

Status: ready
- decision: ready
Based on: approved UR and post-UR routing evidence
Date: 2026-12-01
Owner: Codex

## 1. Routing Evidence

- delivery_context: brownfield
- ui_ux_impact: high
- ui_ux_impact_reason: A revision replaces the approved basis for later work. The exact decision spans chat, Companion status and history for UR, PRD, SD and TP.
- ux_intent_definition_required: yes

## 2. Intent And Success

- primary_user_intent: Understand the runtime check's actual trust and review the current Run during a chat without losing place or asking twice.
- success_signal: The reviewer can explain the reported hook state, find the relevant decision, return to a newer draft after missing the notice and read an entire clipped event. At any source gate the reviewer can distinguish the approved version, the candidate awaiting a decision and the work that would be affected.
- primary_decision_or_action: Choose when to open a newer draft or navigate to the chat, then explicitly decide there. During a revision, review the entire candidate and its changes, approve just that version once or keep editing while the previous approval remains effective.

## 3. Working Modes And State

- working_modes: CLI installation diagnosis; reading a draft; conversing in chat; scanning recent events; comparing an approved document and a proposed revision; checking current activity in chat and in the Companion.
- effective_state_by_mode: The native runtime hook may be disabled, trusted, review-required or unverified. A Run may await a specific human decision. The open reader may hold an earlier version of its document. An event may fit or exceed the available width. A draft can be newly recorded or revised. A proposal can await approval while a previous version remains effective. Later records can supersede an earlier request.
- visible_state_types: CLI verification and next action; decision instructions and a conditional navigation shortcut; a short version notice and persistent title link; a readable timestamp and one line of event text; current activity versus recorded history; document name, readable version and whether approval is pending or recorded.
- effective_state_authority_by_mode: Native hook metadata for trust, Core for gate and decision material, reader-captured bytes for what is currently being read, existing event text and actual available width for disclosure. The authoritative document and approval facts identify the candidate, effective version, affected downstream items and outcome; a chat activity heading contributes no decision.
- primary_state_presentation_owner_by_mode: CLI status, Companion status card, document reader header, and the event list respectively. The chat and Companion display the localized outcome of the same operation and document version. The history preserves prior events when the current status changes.

## 4. Activation, Blockers, Recovery And Transitions

- activation_paths: A status query reads host evidence. Opening or refreshing the Companion reads state. The navigation shortcut sends a deliberate request to chat. A new draft is opened by the reader. Click, keyboard focus and tap reveal clipped text. A revision request opens a complete proposal with highlighted changes and the actual consequences. The two actions name the document to approve and the option to keep editing. Neither showing a proposal nor choosing to edit supersedes an approval.
- blockers: Multiple indistinguishable runtime checks or insufficient native metadata leave verification unresolved. A replaced candidate or changed impact requires a new presentation and a deliberate decision. A stale, missing or different delivery cannot establish that the current decision appeared in this chat.
- recovery_paths: Retain the useful chat shortcut when presentation is uncertain. After a temporary update notice disappears, keep “Neue Fassung öffnen” available beside the document title until the current version is actually displayed. Preserve the old reading position on a failed switch and offer the existing recovery action. If an approval outcome is uncertain, show the uncertainty, reconcile the original operation, and avoid sending the same approval again.
- relevant_state_transitions: Same-version refresh is quiet. A genuinely newer UR, PRD or SD announces once at the top. Reading remains on the original bytes until an intentional switch succeeds. Scanning events adapts to resizing and exposes the original text on request. For example, “Produktanforderungen überarbeitet · Fassung 2”, “Freigabe angefragt für Produktanforderungen · Fassung 2” and an actual approval describe three different facts about one version. A fresh edit is distinguishable even in the same minute. When the next activity starts the current chat heading changes. A retry or unrelated Run adds no success to the selected history.

## 5. Proposed PRD Acceptance Criteria

- proposed_prd_acceptance_criteria: Verify trust for the real two-hook response in either order and all negative cases. Scope the chat shortcut to the same decision and visible instructions. Check notices, persistent access, focus and scroll for each draft type. Exercise actual event overflow at two widths and all three disclosure methods. At all four gates, test a proposed revision, keep editing, stale approval, deliberate approval, archive and dependent reassessment. Compare chat and Companion on a pending decision, recorded result, unknown outcome, retry and switch to new work. Include old events missing version evidence.

## 6. Decision Evidence

- blocking_reason: none
- open_product_questions: none. Exact reliable correlation across Codex surfaces belongs to SD. If correlation is unavailable, the reviewer can still request the decision in chat.
- affected_outputs: User-facing runtime-check verification and guidance, Companion card action, draft reader notice and title link, event rows, chat and Companion status, version-specific revision proposal and approval.
- evidence: The user supplied screenshots of wrapped timestamped events and the persistent update strip, and reviewed the intended alternatives in chat. The agent inspected the current Companion and confirmed an open UR, an explicit chat approval instruction and a redundant “Freigabe prüfen” button. The approved UR binds the desired scenarios. Native CLI 0.163.0 returned six trusted enabled AGDF hooks including two session-start hooks during the installation diagnosis.
- evidence: The SOT registry identifies .agdf/control/BRAND.md, owned by the AGDF maintainer for AGDF user-facing surfaces, SHA-256 960aeb2f12e3e17fea2fb8309045c76fb7b4c6d037f6cd62d59ecbbcf204d6f9. “Decision clarity” and “Permitted next action” map to explicit human approval and navigation-only copy; verify by observing the pending decision and click effect. “Source visibility” and “Visible uncertainty” map to host verification and the version actually being read; compare native hook metadata, displayed version and offered version. “Calm information hierarchy” maps to single-line events and the transient notice; inspect actual narrow/wide layouts and the missed-notice walkthrough with keyboard focus.
- evidence: The user showed an event list where an initial record and an update could both appear as “erfasst”, and a chat asking for a technical reopening command. The source classifier maps draft replacements to document_recorded. The source-revision owner binds the confirmation to a run, gate and preview digest. These observations informed the version and revision scenarios.
- missing_evidence: The proposed interactions have not been implemented or exercised on a changed build. Native and browser validation and human acceptance are later work. The approved UR requests no preview.
- required_next_step: Draft the PRD against the approved UR and these observable review scenarios.