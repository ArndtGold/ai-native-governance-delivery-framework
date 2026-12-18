# TP: Meet PIT on the AGDF homepage

Status: draft
Gate: TP
Gate approval: open
Based on: SD
Date: 2026-12-18
Owner: AGDF
Traceability contract: criteria-chain-v1
Planning Decisions contract: tp-decisions-v1

## 1. Task List

Use [PRD](PRD.md) for product outcomes and [SD](SD.md) for implementation choices. Each task includes its focused checks. The final task verifies their interaction on one built site. Start changes only after the required pre-implementation Brownfield Analysis confirms the path.

| task_id | Task | Owner | Dependencies |
|---|---|---|---|
| T-001 | Prepare en and de assets under pages/public/assets/meet-pit and map the three recordings in pages/films.mjs. Use local FFmpeg to copy the H.264 and AAC streams with fast-start metadata and no embedded subtitles. Copy both posters and VTTs unchanged. Verify against the supplied masters. | Pages | UR §6 media and approved design |
| T-002 | Extend landingPage in pages/src/data/site.ts and the shared navigation and section order in pages/src/pages/index.astro. Render pages/src/components/MeetPit.astro with static story, poster, direct media links and host guidance. Reuse tokens, heading styles and narrow-player clearance. Extend structural and content checks in pages/scripts/landing-page-test.mjs. | Pages | T-001 |
| T-003 | Add pages/public/assets/meet-pit.js as the sole homepage module. Implement menu dismissal, heading focus, native language selection, a replaceable inline player, play coordination with the existing hero, resource-specific retry and stale-event handling. Add positive and negative checks for the exact module and fallback. | Pages | T-002 |
| T-004 | Extend the build hook in pages/astro.config.mjs, exact Worker membership in pages/worker.mjs and explicit routes in pages/wrangler.jsonc. Reuse the range implementation. Extend pages/scripts/video-range-test.mjs with independently specified paths and actual file lengths. | Pages | T-001 |
| T-005 | Run Pages checks and exercise the built site through local Wrangler. Inspect layout, keyboard, touch emulation, playback, captions, failures and byte responses. Record the tested revision, environment, outcomes and remaining limits for review. | Pages verification | T-002, T-003, T-004 |

## 2. Verification Traceability

| criterion_id | design_decision_id | task_id | scenario_id | expected_result | evidence |
|---|---|---|---|---|
| AC-01 | SDD-001 | T-002 | SCN-001 | Both menus use #meet-pit immediately after How it works. Exactly eight sections, one h1 and seven h2s preserve the original order around the insertion. Duplicated, missing and misplaced targets fail. | Built pages/dist/index.html and landing-page-test.mjs mutation results |
| AC-01 | SDD-001 | T-005 | SCN-002 | Compact menu below 1024, link row from 1024 and full desktop brand from 1280 CSS pixels. No cropped content, header collision or horizontal overflow. Story and film stack below 1024. | Viewport captures and measured heading, header and link bounds |
| AC-01 | SDD-003 | T-003 | SCN-003 | Keyboard, pointer and touch reach the same visible heading. The menu closes on selection. Escape returns focus to the menu summary. GitHub and subsequent sections stay reachable. | Browser focus sequence, fragment, open state and visible focus capture |
| AC-02 | SDD-002 | T-002 | SCN-004 | With video and script blocked, the role, progress, blockers, next action, example, human decision and direct links remain readable. The exchange cannot be mistaken for a live approval. | Static copy comparison with both VTTs, rendered fallback and budget results |
| AC-03 | SDD-002 | T-002 | SCN-005 | The project request is identified with Codex Cockpit. Claude guidance gives the optional loaded module, initial off state, full command and second invocation. Setup leads to #setup. | Rendered instructions compared with INSTALL.md and cockpit-contract.js, setup navigation observation |
| AC-04 | SDD-004 | T-001 | SCN-006 | Both 20-second web copies match their master audio and picture. Each has one external caption source and no embedded subtitle stream. JPG and VTT bytes match the corresponding language. | Per-stream hashes, timing and track inventory, byte comparisons and caption cue bounds |
| AC-04 | SDD-003 | T-003 | SCN-007 | English starts paused. A different choice stops the old clip, clears its cues, shows the new poster at zero and keeps focus. Same-language selection retains position. Late events cannot overwrite the latest choice. | Browser focus and selection trace, media times and failure-state captures |
| AC-04 | SDD-004 | T-005 | SCN-008 | One active PIT player displays the selected poster, plays the matching radio check and shows one matching caption at a time. Page language remains English. Entry does not fetch both recordings. | Cold-load network log, observed audio, track language and caption captures for both recordings |
| AC-05 | SDD-003 | T-005 | SCN-009 | The hero respects motion settings and retains muted start, controls and captions. PIT waits for Play. Starting either pauses the other. All three recordings pause, seek, finish and replay. | Browser play and pause events, observed seek positions, hero and PIT control states for both motion preferences |
| AC-05 | SDD-003 | T-003 | SCN-010 | A failed MP4 names the language and problem. Retry remains reachable after another failure. Recovery restores a paused choice and usable focus without starting another film. | Intercepted video requests, visible message, focus and successful subsequent play |
| AC-05 | SDD-004 | T-003 | SCN-011 | A failed VTT has its own retry. Caption recovery restores the selected cues without restarting the film or changing the selected language. | Interrupted and restored VTT responses, position before and after retry and rendered cue |
| AC-05 | SDD-005 | T-004 | SCN-012 | Each MP4 has the correct size and exact route. Valid partial requests return the requested bytes. Unsatisfiable requests return 416. Validators, HEAD, cancellation, short streams and unrelated asset handling retain existing behavior. | Built _headers, Wrangler configuration and video-range-test.mjs output |
| AC-05 | SDD-005 | T-005 | SCN-013 | Local Worker start, middle and suffix responses match the built files. Stale validators fall back to full content. The first out-of-bounds offset yields the correct total. | Local HTTP status, Content-Length, Content-Range and byte-slice comparisons per URL |

## 3. Test Plan

Use the existing Pages commands from scripts/verify-ci.mjs on the integrated revision before implementation review and QA. Run `npm --prefix pages run check`, `npm --prefix pages run test:landing` and `npm --prefix pages run test:public-documents` from the repository root. Retain all builds, public-document checks, hero checks and relevant negative probes. Use the resulting pages/dist for the browser and live local HTTP scenarios. A pre-change build cannot verify the new page.

Use the cached Wrangler executable from pages with `wrangler dev --local --ip 127.0.0.1 --port 8787`. Use an available loopback port if occupied. Keep the session local. Use the existing Playwright tooling with installed Chrome capable of H.264 and AAC. Capture actual browser version, viewport, motion setting and whether touch was emulated. Stop the local test session after verification. Use an isolated test page for failed requests.

| criterion_id | scenario_id | test_route | environment | prerequisites_permissions | owner | expected_evidence | unavailable_action |
|---|---|---|---|---|---|---|---|
| AC-01 | SCN-001 | In test:landing, inspect both menus, heading counts, adjacent IDs and all fragments. Mutate order and IDs in memory. | Node and Astro | Local dependencies and writable build output | Pages | Exact structure passes and each altered fixture fails for the expected reason | Correct the build issue and rerun the landing checks. |
| AC-01 | SCN-002 | Navigate at widths 360, 768, 1023, 1024, 1279, 1280 and 1440. Compare document width with viewport and target bounds with fixed header after scroll. | Local Chrome | Built page and local server | Pages verification | Measurements at both boundaries and representative phone and desktop views | Restore local rendering and repeat missing widths. |
| AC-01 | SCN-003 | Tab to Menu, open, Escape, reopen and activate PIT. Repeat with a tap and desktop link. Check active element, outline, menu state and next Tab. | Chrome keyboard and touch emulation | Local page with module loaded | Pages verification | Visible focus, destination and closed menu in each path | Use supported keyboard and touch contexts and report any untested path. |
| AC-02 | SCN-004 | Run landing assertions. Block module and media, read the example and check all fallback URLs. With a normal build, reject missing, extra, inline and substituted scripts, inline event attributes and crossed mappings. Count both posters. | Built HTML and Chrome | Read access to VTTs and local request interception | Pages | Fallback capture and working local links, expected negative failures, at most 2200 words and 8570997 image bytes | Restore assets or interception and repeat the affected cases. |
| AC-03 | SCN-005 | Compare the two headings and instructions with INSTALL.md sections for Codex and Claude and the Codex companion description. Follow the setup link and inspect its guidance destination. | Source and local browser | Local source and page access | Pages | Host-specific text, full /agdf-companion command and successful fragment jump without invoking a plugin | Resolve missing sources or incompatible guidance with the host owner before claiming accuracy. |
| AC-04 | SCN-006 | For master and copy, run local FFmpeg with `-map 0:v:0 -map 0:a:0 -c copy -f streamhash -hash sha256 -`. Inspect tracks, start, duration and decode through the final frame. Compare each JPG and VTT with `cmp` and check cue timing. | Local film tools | Read masters and web copies, local converter available | Pages | Matching stream hashes and timing, 480 frames per film, one audio and video stream, matching sidecars | Locate the original files or restore the existing tool. Stop asset acceptance if comparison fails. |
| AC-04 | SCN-007 | With captions on, switch EN to DE to EN while playing using arrows and touch. Repeat in pause, on error and during a delayed prior load. Re-select at a nonzero position. | Chrome | Keyboard, touch emulation and delayed local responses | Pages verification | Paused zero only on change, correct checked label, retained focus, no stale cue or error | Repeat with controlled delayed responses and mark missing observations. |
| AC-04 | SCN-008 | With cache disabled, observe entry requests before Play. For each version inspect poster and track, listen to the opening call and check captions near 1 and 14.5 seconds. | Media-capable Chrome | Local media, audio observation and request log | Pages verification | One active player, matching voice and cues, no automatic PIT playback or double transfer | Use a compatible local browser and repeat listening. Keep unobserved audio explicit. |
| AC-05 | SCN-009 | Check normal and reduced motion on fresh loads. Start PIT during hero playback and reverse. Use keyboard and touch controls to pause, seek to 5 seconds and near the end, finish and replay each clip. | Chrome desktop and emulated phone | Local Worker and supported codecs | Pages verification | No concurrent play, expected muted hero behavior, position change and replay in each case | Restore codec or local delivery support and rerun affected clips. |
| AC-05 | SCN-010 | Fail the selected MP4 twice, activate Retry by keyboard each time, allow the next request, then play. Confirm text and alternate language remain usable. | Chrome isolated page | Cache disabled and scoped MP4 interception | Pages verification | Named failure, reachable retry after repeated failure, paused recovery and subsequent playback | Reproduce an actual failed response before assessing recovery. |
| AC-05 | SCN-011 | Fail only the selected VTT with captions enabled. Pause mid-film, restore the response and retry captions. Resume and inspect the next cue. | Chrome isolated page | Scoped VTT interception and visible captions | Pages verification | Caption-specific status, same film and paused time, restored single track | Restore track interception and repeat without using a video reload as proof. |
| AC-05 | SCN-012 | Run test:landing. Check independent literal routes, per-file sizes, malformed and valid ranges, If-Range, HEAD, unrelated URL and method, stream failure and cancellation. Mutate a path and size. | Node Worker tests | Built assets and existing stream fixture | Pages | Range suite output and targeted rejection of path or size drift | Repair the build or fixture and repeat, retaining local Worker checks. |
| AC-05 | SCN-013 | For each URL serving a file of N bytes, request bytes 0–1023, 1024 bytes from the midpoint, the final 1024, bytes starting at N, HEAD and a stale If-Range. Compare response headers and bodies to local slices. | Local Wrangler and HTTP client | Loopback binding and read access to dist | Pages verification | Three 206 slices per file, 416 with bytes */N, correct HEAD length and 200 with stale validator | Restore local Worker access and repeat. A static preview alone leaves this scenario open. |

Run the browser checks together on the verified build and isolate only the failure and cold-load cases. Reuse matching observations in the existing UX Intent Fidelity review, retaining test output, screenshots, request details and any limitations by scenario. Recheck a failure at its original trigger and any affected neighboring behavior after correction. Do not treat a skipped case or setup failure as success. Once the applicable claims are verified, avoid repeated collection without a changed input, gap or contradiction.

Before any merge decision, inspect the applicable Guardrails CI jobs, including the documentation partition and Pages commands from scripts/ci-plan.mjs and scripts/verify-ci.mjs. No scheduled Pages nightly was identified. A local pass cannot establish a remote CI result, production behavior or human acceptance.

## Planning Decisions

| Decision | Source | Status | Resolution | Owner |
|---|---|---|---|---|
| Work order and boundaries | TP | resolved | Prepare assets first. Build the static section and enhancement in order. Extend range delivery from the same media list. Verify the integrated site last. All SD decisions were resolved before SD approval. | AGDF |
| Local verification | TP | resolved | Combine existing repository checks with real local Worker responses and media-capable browser observations. Distinguish emulated touch from physical device testing. No deployment or paid service is required. | Pages verification |

## 4. Brownfield Scope

Before modifying Pages, confirm the approved SD still matches the working tree. Inspect the shared menu and hero in pages/src/pages/index.astro, copy in pages/src/data/site.ts, local fonts, global styles, tokens and narrow controls. Check the existing page and range tests, config, Worker, Wrangler asset binding, approved media and host references. Preserve the existing brand source in SD §2, existing plugin changes and unrelated working files. The scope is confined to the homepage, local media, its delivery and tests.

## 5. Out Of Scope

No replacement of the opening film, new film production, new service, paid tool, website translation, live project access, plugin or approval behavior changes, host qualification, publishing or deployment.

## 6. Risks And Blockers

Treat overlapping audio, misleading human authority, inaccessible navigation, crossed assets, unrecoverable loading or broken seeking as failures to correct and recheck. Keep missing visible evidence open for the appropriate review. If a necessary change would alter an approved decision or criterion, return to its existing owner. The planning inputs have no unresolved material question. No implementation or test result is claimed here.

## 7. Next Step

A new `Approval: TP` allows the pre-implementation Brownfield Analysis. Use its result and the current gate before making changes.

## AGDF Approval Summary (de; source=en)

- Ziel: „Meet PIT“ wird direkt nach „How it works“ eingebunden. Der Einstiegsfilm „Speed meets control.“ bleibt erhalten.
- Aufgabe 1: Aus den vorhandenen Filmen die englische und deutsche Webfassung ohne Neukodierung vorbereiten. Bild, Ton, Vorschaubilder und Untertitel mit den Originalen vergleichen.
- Aufgabe 2: Beide Menüs, den Funkdialog und die Anleitungen für Codex und Claude Code ergänzen. Auch ohne Video muss klar sein, wer die Freigabe erteilt.
- Aufgabe 3: Sprachwechsel, Tastaturfokus und Wiedergabe umsetzen. Es darf immer nur ein Film laufen. Fallen nur die Untertitel aus, soll ein erneuter Versuch die Filmposition erhalten.
- Aufgabe 4: Die bestehende Videoauslieferung auf genau drei Filme erweitern. Prüfen, ob beim Spulen die richtigen Daten ankommen.
- Aufgabe 5: Die gebaute Seite lokal im Browser prüfen. Der Plan umfasst insgesamt 13 Testszenarien, darunter schmale Bildschirme, simulierte Touchbedienung, reduzierte Bewegung, schnelle Sprachwechsel und Ladefehler.
- Grenzen: Die Tests sind geplant und noch nicht ausgeführt. Es entstehen keine zusätzlichen Dienstkosten. Eine Veröffentlichung gehört nicht zum Auftrag.
- Nächster Schritt: Nach der Freigabe wird der aktuelle Quellstand vor der Umsetzung nochmals mit dem Lösungsdesign abgeglichen.
