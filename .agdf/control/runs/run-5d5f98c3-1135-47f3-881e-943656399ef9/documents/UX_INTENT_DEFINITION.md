# UX Intent Definition: Meet PIT on the AGDF homepage

Status: ready
- decision: ready
Based on: approved UR and post-UR routing evidence
Date: 2026-12-18
Owner: AGDF

This analysis proposes observable product behavior for PRD review. It grants no implementation permission.

## 1. Routing Evidence

- delivery_context: brownfield
- ui_ux_impact: medium
- ui_ux_impact_reason: A new destination lets visitors start a second film and choose the language. Switching during playback changes the active media. The visitor needs to know what is selected, what is playing and what to do if either resource fails.
- ux_intent_definition_required: yes

## 2. Intent And Success

- primary_user_intent: Understand what PIT can tell me about my AI’s work and how to open it in the tool I use.
- success_signal: Without starting the film I can explain why a successful test run can still need my decision. I can find my host’s next step and watch the short example in my preferred language.
- primary_decision_or_action: Follow Meet PIT and choose the relevant host instructions. The optional film has a separate, deliberate play action.

## 3. Working Modes And State

- working_modes: Read and find a host, choose a film language, watch or recover playback. The page stays in English.
- effective_state_by_mode: The page describes a run as an example. No live project is connected. English is initially selected. Changing to Deutsch or back stops the previous film and presents the chosen version paused at the start. Only actual playback counts as playing. A failed request leaves the selection intact.
- visible_state_types: Current section, example outcome and pending human decision, host prerequisites, selected language, matching idle poster, loading, playing, paused, ended, captions on or off, unavailable media and recovery.
- effective_state_authority_by_mode: The AGDF record and person giving approval determine actual run status. The host determines availability. The visitor determines the language and requests playback. The media outcome determines playback, current position, caption availability and errors.
- primary_state_presentation_owner_by_mode: The section heading and prose explain PIT. Separate named host instructions explain setup. The language choice shows the current version in text and to assistive technology. The selected film presents transport, captions and any playback problem. The original film keeps its own controls.

## 4. Activation, Blockers, Recovery And Transitions

- activation_paths: Either menu leads to a visible heading below the fixed header. Reading and selecting a language are silent. Play starts the selected recording. Starting either film pauses the other. Pause, seek, caption choice and replay remain available by keyboard and touch.
- blockers: A narrow header could obstruct the target. An unavailable video or caption file can interrupt viewing. Some installations cannot display the Cockpit or lack the Claude module.
- recovery_paths: Dismiss the mobile menu on navigation. On a transient media failure explain which resource is unavailable, offer a visible retry for the selection and keep the other language and written guide available. No forced playback. Direct visitors with missing host support to the existing installation guidance. The site cannot turn on either integration.
- relevant_state_transitions: Entry shows English ready to start. Play leads to playing or a visible problem. Pausing and seeking preserve the active version. A different language stops the old audio, clears old captions and resets to 0:00 with its matching poster. Focus stays with the choice. Choosing the already selected version leaves position unchanged. Retry uses the current language. A late outcome from a previous choice cannot replace it.

## 5. Proposed PRD Acceptance Criteria

- proposed_prd_acceptance_criteria:
  - AC-01. The two menus lead to the same unobscured Meet PIT heading between How it works and Practical outcomes. Check phone, tablet and desktop layouts and keyboard order.
  - AC-02. With video unavailable, the text still explains the current run, progress, blockers, next action and human decision. The example distinguishes tests passed from approval.
  - AC-03. A visitor can distinguish opening the project’s PIT view in a supported Codex Cockpit from typing /agdf-companion in a compatible Claude Code installation. The page never suggests that opening or watching grants approval.
  - AC-04. The 20-second EN and DE films each have matching sound, poster and selectable captions. A language change stays paused and preserves focus. No automatic PIT playback or simultaneous films.
  - AC-05. Both versions support pause, seek and replay. A recoverable failure allows retry. Check these transitions with keyboard and touch and recheck the original film including reduced motion.

## 6. Decision Evidence

- blocking_reason: none
- open_product_questions: none blocking. English first follows the approved summary. Restarting paused after a language change is proposed for review so a visitor can hear the radio check in the chosen language.
- affected_outputs: Pages PRD for discovery, first-person introduction, host guidance, playback, recovery and local evidence.
- evidence:
  - UR.md §§1–7 and BROWNFIELD_REVIEW.md for this run. The two supplied VTTs place the passed-tests call before the question about a green light and the human answer. The agent compared those texts and inspected pages/src/pages/index.astro, pages/src/data/site.ts, INSTALL.md lines 34–40, 75–81, 122–129, 1110–1149 and 1223–1247, and packages/core/lib/control-inspect/cockpit-contract.js line 50. No new UI has been rendered or tried by a user. No preview was requested.
  - The AGDF maintainer owns design intent for AGDF surfaces and communication in .agdf/control/BRAND.md, registered in .agdf/control/SOT_REGISTRY.md. Raw bytes read and hashed together on 2026-12-18, sha256:960aeb2f12e3e17fea2fb8309045c76fb7b4c6d037f6cd62d59ecbbcf204d6f9.
  - Calm information hierarchy → put the role and next action first → follow either menu on a narrow screen → read the role and selected language without interpreting color → inspect the heading, visible text, accessible selection and focus in AC-01 and AC-04.
  - Decision clarity and Visible uncertainty → preserve who decides → read the passed-tests example → identify evidence and the outstanding human choice separately → compare on-page wording against both caption sets in AC-02.
  - Source visibility → show where guidance applies → choose a host → identify prerequisites and reach installation guidance → compare both paths to INSTALL.md and the Codex contract, then exercise the link in AC-03.
  - Permitted next action → identify what can be done now → switch while playing or encounter a failed load → see the selected version paused or a reason and retry → observe sound, captions, focus, retry and recovery in AC-04 and AC-05.
- missing_evidence: none for product definition. Rendering, device behavior, range handling and failure recovery remain to be tested. No native-host qualification or production observation is claimed.
- required_next_step: Incorporate the proposals into the scoped PRD for human review.
