# PRD: Seeking in the AGDF film and choosing the correct installer

Status: draft
Gate: PRD
Gate approval: open
Based on: UR
Date: 2026-12-16
Owner: AGDF website maintainer
Traceability contract: criteria-chain-v1

## 1. Product Scope

Visitors to agdf.iself.eu can inspect a particular moment in the existing 12.25-second film and follow the two installation examples without guessing which agent they install. Restore partial delivery at /assets/agdf.mp4 and correct the introductory sentence above the commands. The approved [UR](UR.md) sets the scope. The [Brownfield Review](BROWNFIELD_REVIEW.md) documents the reproduced hosting difference.

## 2. UX Intent And Success

- ui_ux_impact: low
- ux_intent_definition: directly defined low-impact semantics. Use the existing player and installation section.
- primary_user_intent: Revisit the release decision in the film and choose an installation command.
- success_signal: The selected time and displayed frame agree, and the two agent names correspond to the commands in order.
- primary_decision_or_action: Select a moment on the timeline or follow a command for the intended agent.

Project source .agdf/control/BRAND.md, sha256:960aeb2f12e3e17fea2fb8309045c76fb7b4c6d037f6cd62d59ecbbcf204d6f9. Decision clarity applies to the actual frame and position in AC-001. Permitted next action and Source visibility apply to the agent names and link in AC-004.

## 3. Working Modes And Effective State

| working_mode | effective_state | visible_state_types | effective_state_authority | primary_state_presentation_owner |
|---|---|---|---|---|
| Playback | Loading, paused, playing or ended at a specific time | Frame or poster, time, play and sound state | Browser media playback | Native video player |
| Installation | Two supported examples and access to alternatives | Agent names, commands, guide link | INSTALL.md | Homepage installation section |

## 4. Activation, Blockers, Recovery And Transitions

- activation_and_deactivation: The film starts muted where permitted. With reduced motion or blocked autoplay the visitor chooses Play. Pause and end stop progression.
- blockers_and_visible_next_actions: Native controls remain usable for playback and retry. A media failure must leave the installation section and other links available.
- recovery_paths: Retry playback with Play or reload the page after a transient delivery failure. Visitors needing another installation option can open the complete guide.
- relevant_state_transitions: Seeking from a paused frame selects the new frame without resuming. Seeking during playback continues from the selected position. A failed transfer must not be presented as a successful seek. The installation link leads to the existing guide.

## 5. Acceptance Criteria

- criterion_id: AC-001
  - working_mode: Playback
  - source_state: Playing or paused with the film loaded.
  - trigger_action: Move from the opening shot to the end card, then back to the release scene.
  - expected_effective_state: Each valid selection changes the playback position. A paused film stays paused. A playing film continues from the new position.
  - visible_feedback: The frame, elapsed time and timeline agree after the selection is released.
  - blocker_failure_behavior: A thumb that moves while the old frame and time persist fails this criterion.
  - recovery_next_action: Press Play to resume at the chosen point or retry after a load failure.
  - observable_success: On desktop and at a narrow width, seek to about 10 seconds, back to about 4 seconds and resume there.
  - required_evidence: Observe frames and media times before and after forward and backward seeks in a browser using the actual delivery path under test.

- criterion_id: AC-002
  - observable_success: A valid single byte range returns HTTP 206 with exactly the requested bytes, matching range and length. Check the first two bytes and an interior segment. A range wholly beyond the end returns 416 with the full file size. An ordinary full request returns the identical MP4. Other site assets retain their existing handling.
  - required_evidence: Compare response status, headers and body bytes against pages/public/assets/agdf.mp4 on the local Cloudflare server. Repeat against the public URL after publication.

- criterion_id: AC-003
  - working_mode: Playback
  - source_state: First visit, manual start or end of film.
  - trigger_action: Open the page, start manually if needed, pause, enable captions, toggle sound and replay.
  - expected_effective_state: Playback remains inline and starts muted. Reduced motion waits for a deliberate start.
  - visible_feedback: Poster, frame, captions and native controls remain accessible at both screen sizes.
  - blocker_failure_behavior: If autoplay is unavailable, the poster and Play control remain available.
  - recovery_next_action: Use Play or Replay. Installation and GitHub remain accessible independently.
  - observable_success: The current film remains intact, including the manual playback path and the two homepage links.
  - required_evidence: Browser checks with normal and reduced motion and a manual start, including a narrow layout.

- criterion_id: AC-004
  - working_mode: Installation
  - source_state: Visitor reads the installation introduction.
  - trigger_action: Compare each named agent to the two command lines or open the alternative installation paths.
  - expected_effective_state: Codex corresponds to npx --yes @agdf/cli@latest codex and Claude Code to npx --yes @agdf/cli@latest claude.
  - visible_feedback: The introduction names Codex and Claude Code in that order. The full guide remains linked.
  - blocker_failure_behavior: The examples must not direct a Copilot user to install Claude Code.
  - recovery_next_action: Open the guide for GitHub Copilot and other installation options.
  - observable_success: The published wording, command order and guide target agree with INSTALL.md.
  - required_evidence: Automated regression check of the built installation section and manual comparison with INSTALL.md.

## 6. Non-Goals

No changes to the film, player design, agent installers, release policy or routing of unrelated assets. No automatic production publication.

## 7. Users And Roles

Visitors control playback and choose their own installation path. The website maintainer owns the change and decides when to publish. The installer documentation remains authoritative.

## 8. Constraints

Preserve the public media URL and the original full file. Limit additional request processing to the film. Retain the current accessible controls and script-free authored homepage.

## 9. Evidence Requirements

Compare the Workers delivery path with the observed failure. An Astro preview alone cannot prove range support. Record the deployment source if verifiable, build identity and actual test environment. Keep public verification pending if publication or access is unavailable. For the cited .agdf/control/BRAND.md version, retain timeline and frame evidence for AC-001 and rendered agent labels, commands and guide destination for AC-004.

## 10. Risks And Open Questions

Cloudflare request quotas can affect video availability. The publication trigger is unconfirmed because the public film was visible before the draft PR was merged and the local Cloudflare session expired. Confirm the production version separately before attributing a live change to a commit.

## Approval Decisions

| Decision | Timing | Status | Resolution | Owner |
|---|---|---|---|---|
| Which examples should the installation introduction name? | before_prd | resolved | The approved UR retains the current Codex and Claude Code commands and the complete guide for other agents. | AGDF website maintainer |
| What proves the correction? | before_prd | resolved | Compare exact response bytes and real playback positions on the relevant server. Report live verification separately. | AGDF website maintainer |

## 11. Next Step

After PRD approval, specify how the existing site can serve the film in parts and how the behavior will be tested.

## AGDF Approval Summary (de; source=en)

- Ziel: Im Film gezielt zur Freigabe zurückspringen und den passenden Installationsbefehl finden.
- Umfang: Nur die Auslieferung der MP4 und der Einleitungssatz zur Installation ändern sich. Zusätzliche Cloudflare-Anfragen bleiben auf das Video begrenzt.
- AC-001: Bei einem Sprung auf Sekunde 10 und zurück auf Sekunde 4 stimmen Bild, Zeit und Regler überein. Die Wiedergabe setzt an der gewählten Stelle fort.
- AC-002: Wer zwei Bytes anfordert, erhält zwei Bytes. Auch Ausschnitte aus der Mitte, ungültige Startpositionen und der Abruf des vollständigen Films werden geprüft.
- AC-003: Stummstart, manueller Start, Pause, Ton, Untertitel und Wiederholung bleiben auf breiten und schmalen Bildschirmen nutzbar.
- AC-004: Über den Befehlen stehen Codex und Claude Code. Der Link zur vollständigen Anleitung bleibt erhalten.
- Entscheidungen: Die vorhandenen Befehle bleiben unverändert. Die Prüfung erfolgt mit Cloudflares lokalem Server und nach Veröffentlichung separat auf der öffentlichen Seite. Die Cloudflare-Anmeldung ist abgelaufen, der Veröffentlichungsweg noch offen.
