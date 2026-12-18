# SD: Meet PIT on the AGDF homepage

Status: draft
Gate: SD
Gate approval: open
Based on: PRD
Date: 2026-12-18
Owner: AGDF
Traceability contract: criteria-chain-v1
Design Decisions contract: sd-decisions-v1

## 1. Solution Overview

Add one static Astro section with a small local playback enhancement. Keep the existing opening film in place. The first screen of the new section pairs the radio exchange with the PIT poster. Host instructions follow in reading order. Both menus use the same destination. The built site carries all media and uses the existing byte-range service for each film.

## 2. Ownership And Source Of Truth

- [Approved PRD](PRD.md) owns behavior and the five criteria. [Brownfield Review](BROWNFIELD_REVIEW.md) and [UX analysis](UX_INTENT_DEFINITION.md) explain the existing page and interaction risks.
- Pages owns English copy and menu order in pages/src/data/site.ts and section placement in pages/src/pages/index.astro. A focused pages/src/components/MeetPit.astro renders the text, media area and host instructions. The single local module pages/public/assets/meet-pit.js owns progressive enhancement and playback coordination on this page.
- INSTALL.md (Cockpit in the Codex plugin and PIT in Claude Code) and packages/core/lib/control-inspect/cockpit-contract.js own host guidance. The section describes an example. There is no host connection, live status or approval action.
- The supplied files in UR §6 own the media. Pages owns the mapping between clips, posters and captions. The Astro build owns byte counts, Wrangler selects routes and pages/worker.mjs owns range semantics.
- The AGDF maintainer owns design intent for AGDF surfaces and communication in .agdf/control/BRAND.md, registered in .agdf/control/SOT_REGISTRY.md. Raw bytes read and hashed together on 2026-12-18, sha256:960aeb2f12e3e17fea2fb8309045c76fb7b4c6d037f6cd62d59ecbbcf204d6f9. The reviewed bytes match the PRD. Use Decision clarity, Visible uncertainty, Source visibility, Calm information hierarchy and Permitted next action. Pages tokens, global styles, surfaces and local fonts own visual values.

## 3. Architecture Decisions

- SDD-001: Insert #meet-pit between #how-it-works and #outcomes, use one shared menu entry and switch both navigation layouts at lg with the full brand text in the desktop row only from xl; rationale: the md row must otherwise fit a long brand, five links and GitHub; consequence: tablets keep the existing compact menu and the middle desktop range keeps the recognizable logo with its accessible home name.
- SDD-002: Render the PIT story and two host instructions as static English HTML using existing Pages styles; rationale: the green-light decision and installation guidance must remain available when media fails; consequence: concise copy must stay aligned with the two current host contracts and the homepage word budget.
- SDD-003: Allow exactly one first-party module for the PIT controls, menu dismissal and mutual playback exclusion with direct media links as fallback; rationale: CSS visibility cannot stop sound, coordinate the existing hero elements or recover a failed caption request; consequence: replace the page-wide zero-script assertion with a strict exception and retain working static content without the module.
- SDD-004: Mount one native PIT player for the active language, use one external caption track per version and copy the supplied audio and video streams losslessly into web MP4s without the embedded subtitle stream; rationale: both supplied masters also contain timed text that could duplicate the selectable VTT captions; consequence: web containers have distinct byte sizes and require stream comparison against the untouched originals.
- SDD-005: Share a finite film list between markup, the build size hook and the existing Worker and verify the explicit Wrangler paths against it; rationale: current single-film routing and size assumptions omit both new recordings and a wildcard would affect unrelated assets; consequence: the checked static Wrangler list must stay synchronized when a film changes.

## 4. Integration Points

### Entry, layout and guidance

Add Meet PIT after How it works in landingPage.navigation. Retain the native mobile details menu and the GitHub action. On same-page activation close the menu and allow normal fragment navigation. For PIT, move keyboard focus to the heading without a second scroll. Keep the section scroll offset below the fixed bar. Use the existing lg (1,024 CSS pixels) and xl (1,280 CSS pixels) thresholds. Escape closes an open menu and returns focus to its summary.

Use one labelled section with one h2 and the existing section-shell, max-width, spacing and section-title treatments. On wide screens place the introduction and short radio exchange on the left and the uncropped 16:9 player on the right. Stack in that order below lg. Use a short monospaced radio cue, normal text for the reply and visible “PIT informs. You decide.” Keep the test result illustrative. Avoid an approval button or a green success indicator. Apply the existing narrow-player clearance for native controls to the PIT frame without changing the hero.

Follow with paired Codex and Claude Code headings, stacked on narrow screens. Give a plain-language project request for Codex with Cockpit support. Show /agdf-companion as literal text with the compatible module prerequisite, initial off state, full typing and repeat-to-disable behavior. Link to the existing #setup and its installation guidance. Leave site language, plugins and the project untouched.

### Selection, playback and recovery

Render the English poster with width and height, direct links to both local MP4s and their VTTs and the full guide in the initial document. Expose film data through that markup. After successful initialization, replace the poster area with the labelled language choice and player. Retain the links as a fallback on failure. Use English and Deutsch with a native radio group, a visible checked marker, a language label, visible keyboard focus and the appropriate language metadata. Keep the group outside the replaceable player. English starts selected.

Use native controls, playsinline, preload none, matching poster, a direct MP4 src and one labelled captions track. Set neither loop nor autoplay on PIT. On a changed selection pause the old element, remove its source and track, release the load and replace only the player with a fresh paused instance. Preserve focus and the caption preference when available. Scope all callbacks to the current element and track. Re-selecting the active language does nothing. Only mount the selected film.

Coordinate play events for the active PIT player and the two existing motion-specific hero elements. A real start pauses the others. Ignore stale play events from detached or already paused elements and cancel pending hero autoplay when PIT starts. Never start the other film in response to pause, end, switch, retry or failure. Preserve the opening film’s source conditions, muted default, controls, captions, poster and reduced-motion behavior.

Report current video and track errors beside the player by language and resource in a polite status region. Give Retry a visible keyboard-accessible action. For a failed video, reload the current source paused and restore focus to usable controls. For a failed track, replace only that track, reapply the caption choice and keep playback position. Keep a repeated failure actionable, suppress outdated messages, and leave the language choice, fallback links and host guide accessible.

### Local media and routing

Use pages/films.mjs for the original /assets/agdf.mp4 and two variants under /assets/meet-pit/ with stems en and de and extensions .mp4, .jpg and .vtt. Retain the existing hero poster and caption URLs. The Astro component emits the variant metadata from this list. The client reads the same data from the rendered section. Keep absolute workstation paths out of the site.

During asset preparation use the local film toolchain once to copy the H.264 and AAC streams with fast-start metadata. Keep the supplied posters and VTTs byte-identical. The web assets reside under pages/public/assets so builds need no converter, new package, paid service or source directory.

For each MP4, stat the exact built file and append its own X-Asset-Size rule in pages/astro.config.mjs. Use exact pathname membership for GET and HEAD in pages/worker.mjs. List only these three paths in pages/wrangler.jsonc run_worker_first. Reuse the current streaming, size fallback, validators, range parsing, cancellation, header cleanup and asset passthrough. Do not buffer whole movies or route captions and pictures through the range handler.

## 5. Constraints And Compatibility

Use .agdf/control/BRAND.md at sha256:960aeb2f12e3e17fea2fb8309045c76fb7b4c6d037f6cd62d59ecbbcf204d6f9. Decision clarity and Visible uncertainty require a human answer in words. Source visibility keeps prerequisites next to each host. Calm information hierarchy and Permitted next action favor the existing Inter type, JetBrains Mono for radio and command text, dark surfaces, teal accents and token-based focus outlines. Preserve reduced motion and legibility without color.

Keep Astro, Tailwind, native media controls, the current static output and Worker binding. No framework change, persisted language, data migration, telemetry or external request for playback. The static fallback offers direct resources. Inline switching, retry and coordinated playback require the enhancement. Keep the 2,200-word and 8,570,997-byte image ceilings, counting both posters. Reversal removes the PIT section, its links and assets and the two corresponding routes together. No host rollback is involved.

## 6. Test And Evidence Strategy

Existing Pages tests enforce the hero, seven original sections, no client script, valid fragments, content boundaries, asset budgets and one ranged file. They cannot establish focus, caption behavior, effective playback or real local routing. Before implementation review and QA, use the same Pages check, landing and public-document commands from scripts/verify-ci.mjs on the changed revision. Keep their builds and existing negative probes. Extend only the affected expectations.

- In pages/scripts/landing-page-test.mjs check the exact eight-section sequence, one h1 and seven h2s, both navigation paths, the guide, required phrases, language mappings, fallbacks and no PIT autoplay. Permit only the exact same-origin meet-pit.js module and require its built file. Reject added, inline, missing and substituted scripts, inline event attributes, bad anchors, duplicate sections and crossed languages. Retain the hidden-attribute guard and original hero assertions. Include both posters in the image check.
- Compare each web copy’s compressed audio and video payloads and timing with its master. Verify 20 seconds, poster and VTT identity, language and cue alignment. Check initial network requests and actual rendered captions. The site must not fetch both recordings on entry.
- Extend pages/scripts/video-range-test.mjs with independently expected paths, real build sizes, route equality and byte checks per film. Keep valid, invalid, suffix, open-ended, conditional, HEAD, 416, passthrough, truncated-stream and cancellation coverage. In a local Wrangler session confirm initial, middle and end bytes against each file, response lengths and seeking in a browser. The Node stream substitute alone cannot demonstrate this.
- Exercise the built page at phone, tablet, either side of the lg and xl boundaries and desktop widths with keyboard and touch. Check menu dismissal, header clearance, focus, reading order, command wrapping, the setup link, playback disabled and the script blocked. Verify the radio example and host text against the captions, INSTALL.md and Codex source. Inspect both motion preferences.
- Play each film, pause, seek, replay, start the other film, switch rapidly in both directions and reselect the active language. Observe the actual position, audio, poster, caption cues, selected state and focus. Interrupt an MP4 and a VTT separately, retry and confirm recovery with the selected language. Check stale errors after a switch. Use the existing browser tooling with media support. Mark emulated touch and any missing native device coverage explicitly.

Reuse the resulting observations, screenshots, network responses and checks with revision and environment in the existing UX Intent Fidelity review under the PRD IDs below. Recheck failures and affected neighbors. Static assertions alone cannot prove visible success. CI uses the documentation partition in scripts/ci-plan.mjs and the Guardrails workflow for PRs. Verify applicable results before a merge decision. No scheduled Pages nightly was identified. No local outcome proves deployment, native host behavior or human approval.

## 7. Acceptance Traceability

| criterion_id | design_response | source_of_truth | design_decision_ids | compatibility_risk |
|---|---|---|---|---|
| AC-01 | Shared fragment, paired breakpoints, heading focus and menu dismissal | Pages navigation owner, pages/src/data/site.ts and pages/src/pages/index.astro | SDD-001, SDD-003 | Fixed-bar overlap or focus loss at layout transitions. Check both sides of each breakpoint. No URL migration. |
| AC-02 | Static radio exchange and human answer in the section reading order | AGDF editorial owner, PRD §1, supplied VTTs and pages/src/data/site.ts | SDD-002 | A green state could imply approval. Use explicit words even when playback fails. No data migration. |
| AC-03 | Host-specific text, literal command and setup fragment | AGDF host owners, INSTALL.md and packages/core/lib/control-inspect/cockpit-contract.js | SDD-002 | Host support varies. State prerequisites beside each instruction. No plugin migration. |
| AC-04 | Fixed language group, fresh player and one matching caption source | Pages media owner, UR §6 masters, pages/films.mjs and MeetPit.astro | SDD-003, SDD-004 | Native subtitle duplication and late events. Compare streams and exercise rapid switches. Originals remain intact. |
| AC-05 | Play coordination, error-specific retries and one existing range implementation | Pages player and delivery owners, pages/src/pages/index.astro, pages/astro.config.mjs, pages/worker.mjs and pages/wrangler.jsonc | SDD-003, SDD-004, SDD-005 | Autoplay races, stale lengths or overly broad paths. Check the original and both variants locally. Existing hero URL and protocol remain stable. |

## 8. Risks And Open Questions

Remaining risks concern browser-specific media controls, slow or failed responses and header fit at intermediate widths. Resolve these by observation on the built page. Report a gap if a requested behavior cannot be exercised. No material design question remains open.

## Design Decisions

| Decision | Timing | Status | Resolution | Owner |
|---|---|---|---|---|
| Header and placement | before_sd | resolved | Use the shared #meet-pit destination, compact navigation below lg and full desktop brand from xl. | Pages |
| Information hierarchy | before_sd | resolved | Render the decision and host instructions in static HTML alongside the supplied artwork using current site tokens. | AGDF |
| Client behavior | before_sd | resolved | Permit one strictly checked local module. Keep fallback links and host guidance usable without it. | Pages |
| Captions and recovery | before_sd | resolved | Use one player, lossless audio and video copies, one VTT per version and separate video and caption retries. | Pages |
| Seeking | before_sd | resolved | Share exact film paths for the page, build and Worker. Test Wrangler parity and real per-file ranges. | Pages |

## 9. Next Step

A new `Approval: SD` permits the task plan. This design does not implement, publish or qualify the feature.

## AGDF Approval Summary (de; source=en)

- Aufbau: „Meet PIT“ steht direkt nach „How it works“. Auf großen Bildschirmen stehen Funkdialog und Film nebeneinander, auf kleinen untereinander. Darunter folgen die Anleitungen für Codex und Claude Code.
- Navigation: Unter 1.024 Pixeln Breite bleibt das kompakte Menü aktiv. Ab 1.024 Pixeln erscheint die Linkleiste, ab 1.280 Pixeln zusätzlich der volle Projektname. Beim Sprung zu PIT schließt sich das Menü.
- Bedienung: Ein einzelnes lokales Skript übernimmt Sprachwechsel, erneutes Laden und das gegenseitige Pausieren der Filme. Das ist eine gezielte Ausnahme von der bisherigen Regel, die jedes Skript ausschließt. Ohne Skript bleiben Texte und direkte Filmverweise nutzbar.
- Medien: Englisch ist vorausgewählt. Beim Wechsel stoppt der Film und zeigt das neue Vorschaubild bei 0:00. Die Webkopien übernehmen Bild und Ton ohne Neukodierung. Pro Sprache gibt es eine Untertitelspur. Die Originale bleiben unverändert.
- Auslieferung: Die bestehende Technik zum Spulen wird auf genau drei Filme erweitert. Die Seite lädt beim Einstieg nicht beide PIT-Filme. Neue Dienste oder Zusatzkosten sind nicht vorgesehen.
- Prüfung: Vorgesehen sind lokale Tests für Bildschirmgrößen, Tastatur, Touchbedienung, Untertitel, Ladefehler, reduzierte Bewegung und das Spulen in allen drei Filmen. Der Abschnitt ist noch nicht umgesetzt. Eine Veröffentlichung gehört nicht zum Auftrag.
- Nächster Schritt: Die Freigabe erlaubt die Aufgabenplanung.
