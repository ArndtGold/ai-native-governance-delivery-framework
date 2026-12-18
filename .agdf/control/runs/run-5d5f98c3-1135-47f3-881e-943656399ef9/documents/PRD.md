# PRD: Meet PIT. Your AI Race Engineer.

Status: draft
Gate: PRD
Gate approval: open
Based on: UR
Date: 2026-12-18
Owner: AGDF
Traceability contract: criteria-chain-v1

## 1. Product Scope

Introduce PIT on the English AGDF homepage. Place Meet PIT in both menus immediately after How it works. The destination follows the control loop and precedes Practical outcomes. Keep Speed meets control. as the opening film. Use the existing two 20-second PIT recordings, each with its own poster and captions, as a second film visitors can choose to watch.

The heading is “Meet PIT. Your AI Race Engineer.” The opening line is “Every racing driver has a race engineer. Now your AI has one, too.” Use the film’s radio exchange to explain the human decision in writing. Suggested copy follows.

> PIT shows you what your AI is working on, what’s blocking the current run and what comes next. When a decision is yours, PIT flags it.
>
> “All tests passed. Green light?”
>
> The tests tell you what passed. You decide whether the work can move ahead.
>
> **PIT informs. You decide.**

Give visitors separate instructions for Codex and Claude Code. The page explains how to open PIT in the selected project. All real actions happen in the host.

## 2. UX Intent And Success

- ui_ux_impact: medium
- ux_intent_definition: ready, [UX Intent Definition](UX_INTENT_DEFINITION.md), following [Brownfield Review](BROWNFIELD_REVIEW.md).
- primary_user_intent: Understand PIT’s role in my project and find the next step for the tool I use.
- success_signal: I can tell who gives the green light and how to open PIT without watching the film. When I play it, the language I chose matches what I see, hear and read.
- primary_decision_or_action: Go to Meet PIT, read the example and find my host. Watching is optional.

The AGDF maintainer owns design intent for AGDF surfaces and communication in .agdf/control/BRAND.md, registered in .agdf/control/SOT_REGISTRY.md. Raw bytes read and hashed together on 2026-12-18, sha256:960aeb2f12e3e17fea2fb8309045c76fb7b4c6d037f6cd62d59ecbbcf204d6f9. Apply Calm information hierarchy to discovery and language, Decision clarity and Visible uncertainty to the test result, Source visibility to setup and Permitted next action to playback and recovery. No preview was requested or used.

## 3. Working Modes And Effective State

| working_mode | effective_state | visible_state_types | effective_state_authority | primary_state_presentation_owner |
|---|---|---|---|---|
| Discover | The page describes an illustrative run. | Current section, test result, pending decision | The example is editorial. A person decides in an actual run. | Navigation, PIT heading and explanation |
| Find setup | Availability depends on the installation and host. | Codex or Claude Code prerequisites and next step | The installed host and AGDF integration | Named instructions and existing installation guidance |
| Select language | English initially, then the visitor’s current choice | Language name, matching poster, paused state | Visitor selection | Film language choice and selected film |
| Watch | Only the active film can play. | Loading, playing, paused, current position, captions, ended or unavailable | Actual media state and visitor controls | Active player and its recovery message |

## 4. Activation, Blockers, Recovery And Transitions

- activation_and_deactivation: Navigation and changing language leave PIT paused. Play starts the chosen version and pauses the other film. Pause and end leave playback under visitor control.
- blockers_and_visible_next_actions: Keep the destination clear of menus. Explain missing host prerequisites and link to installation guidance. Identify a failed video or caption load for the current language.
- recovery_paths: Provide a visible retry for transient failures, keep the other language available and leave all written guidance readable. Retry uses the selected language. A failed retry keeps recovery available.
- relevant_state_transitions: A different language stops the previous recording, removes its captions and shows the new poster paused at 0:00. Focus stays on the choice. Reselecting the same language preserves position. Ignore stale load results. Replay after the end requires a deliberate start.

## 5. Acceptance Criteria

- criterion_id: AC-01
  - working_mode: Discover
  - source_state: Homepage in either navigation layout.
  - trigger_action: Follow Meet PIT by keyboard, touch or pointer.
  - expected_effective_state: Both routes reach the same section immediately after How it works and before Practical outcomes.
  - visible_feedback: The heading is visible below the fixed header and the mobile menu clears the destination. Focus is discernible.
  - blocker_failure_behavior: Narrow widths must leave the menu and GitHub link reachable without overlap or sideways scrolling.
  - recovery_next_action: Close or reopen the menu and continue to the section in reading order.
  - observable_success: A visitor can reach the feature and continue to the remaining sections. The original seven sections keep their order.
  - required_evidence: Built-page order and negative checks, visible heading and focus at phone, tablet and desktop widths. Apply Calm information hierarchy.

- criterion_id: AC-02
  - working_mode: Discover
  - source_state: Video stopped or unavailable.
  - trigger_action: Read the heading, introduction and green-light example.
  - expected_effective_state: PIT reports current work, progress, blockers, the next step and when the human must decide. Passing tests leave approval with the human.
  - visible_feedback: The role, example and “PIT informs. You decide.” remain explicit in text.
  - blocker_failure_behavior: Missing media cannot hide the distinction or turn the example into a live status.
  - recovery_next_action: Continue to the host instructions without starting a film.
  - observable_success: A reader can explain why a successful test leaves a decision open.
  - required_evidence: Compare visible text with both supplied caption sets with playback blocked. Check Decision clarity and Visible uncertainty.

- criterion_id: AC-03
  - working_mode: Find setup
  - source_state: A visitor wants PIT in their project.
  - trigger_action: Read the instructions for the chosen host.
  - expected_effective_state: With AGDF and Cockpit support in Codex, ask to open PIT for this project. In Claude Code with the optional module loaded, type /agdf-companion in full. Repeat to turn it off.
  - visible_feedback: Separate host names, prerequisites and actions. Explain that Claude’s panel starts off and the command can be absent from the menu.
  - blocker_failure_behavior: Do not assume every installed version or host supports these features. No web action claims to open a project or grant approval.
  - recovery_next_action: Follow the existing installation guidance if the integration is missing.
  - observable_success: A visitor can identify the applicable action without confusing the Claude command with Codex.
  - required_evidence: Check both instructions against INSTALL.md and the Codex Cockpit contract. Follow the setup link and check Source visibility.

- criterion_id: AC-04
  - working_mode: Select language
  - source_state: First visit, playing, paused or failed PIT film.
  - trigger_action: Choose English or Deutsch, including a change during playback.
  - expected_effective_state: English initially. Switching stops prior audio and captions and resets the chosen 20-second film to the beginning, paused. The page stays English.
  - visible_feedback: The selected name is readable and accessible without color. Its poster, audio and selectable captions match. Keyboard focus remains on the choice.
  - blocker_failure_behavior: Changing language cannot play audio, show stale captions or display an earlier failure for the new selection.
  - recovery_next_action: Start the selected film or change back. Selecting the active version again preserves position.
  - observable_success: Both directions work. The opening radio check plays in the chosen language and only matching captions appear.
  - required_evidence: Check both posters, spoken introductions, captions and accessible selection. Exercise repeated switches with keyboard and touch. Check Calm information hierarchy and Permitted next action.

- criterion_id: AC-05
  - working_mode: Watch
  - source_state: Either PIT version ready, loading, paused or playing, with the opening film available.
  - trigger_action: Play, pause, seek, enable captions, finish, replay and start the other film. Interrupt a load and retry.
  - expected_effective_state: PIT plays only on request. Only one film plays at a time. The opening film retains its controls, captions, muted start and reduced-motion behavior.
  - visible_feedback: Controls reflect playback, position and captions. A failed video or caption load identifies the affected resource and offers a visible retry.
  - blocker_failure_behavior: Failed playback leaves the written explanation, instructions and alternate language usable.
  - recovery_next_action: Retry the current choice, start again after recovery or read on. A failure never starts another film.
  - observable_success: Visitors can watch and seek all three local recordings using desktop and mobile controls, recover from a failed load and replay without competing sound.
  - required_evidence: Observe playback, seek, retry, keyboard controls, captions and motion preferences. Verify all three local video responses and isolation of unrelated assets. Check Permitted next action.

## 6. Non-Goals

No replacement of the opening film, new media production, paid service, translation of the full site, plugin installation, change to host behavior or approval rules, deployment or release.

## 7. Users And Roles

Visitors evaluating AGDF and teams using Codex or Claude Code choose what to read or play. In an actual project PIT informs the person responsible for approval. The page has no access to the project. The AGDF maintainer owns the product decision.

## 8. Constraints

Preserve the Formula 1 theme and existing site typography. Keep navigation, reading order, visible focus, language selection and playback usable on small screens and by keyboard. Respect the homepage word limit. Serve the supplied assets from the built site. Avoid fetching both full PIT recordings on entry. The result must work without the production workstation or a paid provider.

## 9. Evidence Requirements

Use [UR](UR.md) §§3–7 as the scope and media source. Compare the installed guidance in INSTALL.md with packages/core/lib/control-inspect/cockpit-contract.js. Record local build and page checks, observed viewport and browser coverage, actual playback positions and caption changes, and recovery after an induced failure. Check per-file sizes, successful partial responses, unsatisfiable ranges, conditional requests and unrelated assets. Identify emulated device coverage explicitly. Page checks cannot establish live hosting, native host availability or human acceptance.

The AGDF maintainer owns design intent for AGDF surfaces and communication in .agdf/control/BRAND.md, registered in .agdf/control/SOT_REGISTRY.md. Raw bytes read and hashed together on 2026-12-18, sha256:960aeb2f12e3e17fea2fb8309045c76fb7b4c6d037f6cd62d59ecbbcf204d6f9. Retain observable evidence for Calm information hierarchy (AC-01, AC-04), Decision clarity and Visible uncertainty (AC-02), Source visibility (AC-03) and Permitted next action (AC-04, AC-05). Recheck the passages if the cited bytes change. No observation of the proposed page or user testing is claimed at drafting time.

## 10. Risks And Open Questions

The extra link can crowd the fixed header. Two 18 MB recordings can cause unnecessary transfer. Embedded and external captions can overlap. A mismatched asset size can break seeking. Verify each risk against the relevant criterion. No product question remains open for drafting.

## Approval Decisions

| Decision | Timing | Status | Resolution | Owner |
|---|---|---|---|---|
| Placement and message | before_prd | resolved | Keep the opener and add Meet PIT after the control loop. Explain human approval in the text and film. | AGDF |
| Film behavior | before_prd | resolved | Start with English selected. When language changes, stop and return to the start, paused, so the visitor hears the full radio exchange on Play. | AGDF |
| Setup and scope | before_prd | resolved | Explain each supported host separately. Use the existing local films and verify locally. No new costs or deployment. | AGDF |
| Responsive navigation and delivery | later_sd | deferred | Choose how the header fits and how the existing delivery path covers the three films consistently. | Pages solution design |

## 11. Next Step

Review this draft. A new `Approval: PRD` permits solution design for this scope. Implementation and publication remain outside this decision.

## AGDF Approval Summary (de; source=en)

- Ziel: Besucher verstehen auch ohne Video, wie PIT sie als KI-Renningenieur unterstützt und wann sie selbst entscheiden.
- Umfang: „Meet PIT. Your AI Race Engineer.“ erhält einen eigenen Abschnitt auf der englischen AGDF-Startseite. „Speed meets control.“ bleibt der Einstiegsfilm.
- AC-01: „Meet PIT“ führt in beiden Menüs direkt hinter „How it works“ und vor „Practical outcomes“. Auch auf schmalen Bildschirmen bleibt die Überschrift frei sichtbar.
- AC-02: PIT zeigt den Arbeitsstand, Blockaden und den nächsten Schritt. „All tests passed. Green light?“ Die Freigabe erteilt der Mensch. „PIT informs. You decide.“
- AC-03: In Codex mit AGDF-Cockpit sagst du „Öffne PIT für dieses Projekt“. In Claude Code schaltet `/agdf-companion` das optionale Panel ein und aus, sofern das Modul geladen ist. Ein Link führt zur Installationshilfe.
- AC-04: Englisch ist vorausgewählt. Beim Sprachwechsel stoppt der 20-Sekunden-Film und steht mit dem passenden Vorschaubild bei 0:00. Ton und wählbare Untertitel folgen der Auswahl Deutsch oder Englisch.
- AC-05: PIT startet nur auf Wunsch. Es läuft immer nur ein Film. Alle drei Aufnahmen lassen sich abspielen, pausieren und spulen. Bei Ladefehlern gibt es einen neuen Versuch. Geprüft werden auch Tastatur, Touchbedienung und reduzierte Bewegung.
- Entscheidungen: Die vorhandenen Filme werden ohne Zusatzkosten lokal eingebunden. Plugins und Freigaben bleiben unverändert. Die technische Planung für Navigation und Videoauslieferung folgt nach der Freigabe. Der PIT-Abschnitt ist noch nicht umgesetzt oder veröffentlicht.
