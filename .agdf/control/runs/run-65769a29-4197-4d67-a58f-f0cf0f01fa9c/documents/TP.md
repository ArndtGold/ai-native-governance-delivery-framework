# TP: Verify film seeking and match the installation commands

Status: draft
Gate: TP
Gate approval: open
Based on: SD
Date: 2026-12-16
Owner: AGDF website maintainer
Traceability contract: criteria-chain-v1
Planning Decisions contract: tp-decisions-v1

## 1. Task List

The [PRD](PRD.md) sets acceptance. The [SD](SD.md) fixes the routing, response handling and copy. Execute the local work on one candidate and preserve the release boundary.

| task_id | Task | Owner | Dependencies |
|---|---|---|---|
| T-001 | Establish the baseline with the existing film, local Wrangler and the rendered setup section. Add regression probes for the two defects before changing their owners. | Codex | Approved TP and current delivery authorization |
| T-002 | Bind the existing dist assets in pages/wrangler.jsonc and add pages/worker.mjs for the exact MP4 path. Implement the SD range, validator, streaming and cancellation rules. Integrate deterministic Node tests in pages/scripts/video-range-test.mjs with the existing test:landing path in pages/package.json. | Codex | T-001 |
| T-003 | Change the first sentence of installation.description in pages/src/data/site.ts as specified in SD section 4. Complete the rendered setup and negative checks in pages/scripts/landing-page-test.mjs. | Codex | T-001 |
| T-004 | Verify the combined build on the local Workers server, exercise the native player and links, and retain observations for review. Run the existing pages checks. | Codex | T-002, T-003 |
| T-005 | After separate publication, check public delivery, playback and setup against the tested build. Attribute a live version only with deployment evidence. | AGDF website maintainer | T-004 and independent publication by the operator |

## 2. Verification Traceability

| criterion_id | design_decision_id | task_id | scenario_id | expected_result | evidence |
|---|---|---|---|---|---|
| AC-002 | SDD-001 | T-001 | SCN-001 | The initial two-byte probe detects the original failure on the unfixed build. Unrelated paths have a recorded baseline. | Wrangler response status, headers, byte count and route sample |
| AC-004 | SDD-003 | T-001 | SCN-002 | The new setup assertion rejects the old Copilot introduction even though both command strings exist. | Landing test failure on original dist/index.html |
| AC-002 | SDD-002 | T-002 | SCN-003 | Bounded, open, suffix and clamped reads yield exact 206 intervals. Unsatisfiable reads yield empty 416. Unsupported syntax keeps full delivery. | Node range cases and local HTTP byte comparisons |
| AC-002 | SDD-002 | T-002 | SCN-004 | Strong matching validators permit slicing. Stale or weak ones return full content. Unusable upstream responses never become spurious 206 responses. | Asset fixture results and conditional HTTP transcript |
| AC-002 | SDD-002 | T-002 | SCN-005 | Concurrent responses remain independent. Cancellation releases the reader, and a short stream fails visibly. | Stream fixture assertions, concurrent request checksums and subsequent full hash |
| AC-002 | SDD-001 | T-004 | SCN-006 | Only the exact film pathname has worker-first routing. Ordinary assets and missing paths retain their behavior. | Wrangler configuration and before/after route comparison |
| AC-003 | SDD-002 | T-004 | SCN-007 | Full GET still serves the identical MP4 after partial delivery. HEAD carries the full length without a body. | GET digest, size, media type, validators and HEAD headers |
| AC-004 | SDD-003 | T-003 | SCN-008 | Setup pairs Codex with codex and Claude Code with claude, in order. The guide resolves to INSTALL.md. Reversing the commands fails the check. | Landing test output, rendered setup and INSTALL.md comparison |
| AC-001 | SDD-001 | T-004 | SCN-009 | The visible player loads the configured asset path, exposes a seekable interval containing 4 and 10 seconds, and reaches the selected scenes. | Browser network observation, seekable bounds and frames |
| AC-001 | SDD-002 | T-004 | SCN-010 | Paused forward and reverse seeks settle on the end card and release scene, remain paused and resume at the chosen scene. | Paused timeline captures and elapsed-time samples |
| AC-001 | SDD-003 | T-004 | SCN-011 | During playback both seeks change the displayed frame and time, then playback advances without another Play action. | Native-control recording or paired frames and time samples |
| AC-003 | SDD-003 | T-004 | SCN-012 | Motion preference and autoplay restrictions leave one usable inline player. Poster, sound, captions, pause and replay work. | Browser state and visible control, poster and caption observations |
| AC-003 | SDD-001 | T-004 | SCN-013 | An unavailable film leaves setup and repository links usable. Restoring delivery allows playback again. | Local blocked-request observation, destinations and retry result |
| AC-002 | SDD-001 | T-005 | SCN-014 | The public endpoint meets the same byte and full-file checks after publication. | Dated public HTTP comparison and deployment identity if available |
| AC-001 | SDD-003 | T-005 | SCN-015 | Public controls show the same seek and resume behavior at both widths. | Dated public playback observations |
| AC-003 | SDD-003 | T-005 | SCN-016 | Public playback modes, media controls and links work at both widths. | Dated public player and link observations |
| AC-004 | SDD-003 | T-005 | SCN-017 | The public setup text, command order and guide agree with the verified candidate. | Dated public section capture and destination |

## 3. Test Plan

Use the [Brownfield Review](BROWNFIELD_REVIEW.md) as the prior failure record. Reproduce the two narrow failures against the original build to show that the new checks detect them. Retain the revision, any local change identity, build digest, tool versions, origin and results in existing Run evidence. A failed launch supplies no regression evidence.

- Build from the repository root with `npm --prefix pages run build`. For the local HTTP and browser checks, start `npm exec --offline --yes --package=wrangler@4.114.0 -- wrangler dev --local --ip 127.0.0.1 --port 8789` from pages. Use a free loopback port if occupied and record it. Restart after the combined build. Keep the existing Astro preview separate.
- Compare each GET response with bytes from `pages/public/assets/agdf.mp4` using an independent Node file read and fixed expected offsets. Record status, Content-Range, actual length, declared length and byte equality. N is 6,933,136 for the approved clip. The full digest is in SD section 6. Never derive the expected offsets from the handler under test.
- Run deterministic tests under Node 22 using a controlled ASSETS binding and test-only stream fixtures. Use actual Wrangler for routing and FixedLengthStream behavior. Do not ship test substitutes in the site. Before technical QA run `npm --prefix pages run check`, `npm --prefix pages run test:landing` and `npm --prefix pages run test:public-documents`. Preserve the existing player, no-script and public-document assertions.
- For browser rows use the actual native controls at desktop and narrow widths, targeting 1440 × 900 and 390 × 844 CSS pixels in Chromium and WebKit where available. Record engine, width, motion setting, visible frames, elapsed time, paused state and relevant link targets. Wait for the seek to settle and a frame to render. A moved thumb or scripted assignment alone cannot establish success. Record missing engine or device coverage precisely.

| criterion_id | scenario_id | test_route | environment | prerequisites_permissions | owner | expected_evidence | unavailable_action |
|---|---|---|---|---|---|---|---|
| AC-002 | SCN-001 | Send GET /assets/agdf.mp4 with Range bytes=0-1 on the initial build. Sample the poster, VTT, homepage and a missing path. | Original local Wrangler build | Read access to baseline and loopback port | Codex | Original 200 with N bytes, plus static status and body references | Resolve port or build errors. If baseline differs, reconcile with Brownfield before attributing a fix. |
| AC-004 | SCN-002 | Run the focused setup assertion on the original rendered section. | Node 22, pages/dist | Original build and new assertion | Codex | A label mismatch with the original commands present | Use the original section as a negative fixture if rebuilding is impossible and record the limit. |
| AC-002 | SCN-003 | Run `node pages/scripts/video-range-test.mjs` and repeat GETs on Wrangler for bytes=0-1, 4096-5119, 6933132-, -4, 6933134-9999999, oversized suffix, 6933136-, -0, very large decimal, reversed, malformed, unknown unit and multi-range. | Node and local Workers | File oracle and candidate server | Codex | First three spans are 2, 1024 and 4 bytes. Final two bytes clamp correctly. Oversized suffix gives all N in a 206. Out-of-file start and zero suffix give 416 with bytes */6933136. Unsupported forms yield full 200. | Restore the runtime and rerun affected rows. Block range sign-off on missing or unequal bytes. |
| AC-002 | SCN-004 | Exercise If-Range with exact strong, stale and weak tags and reliable versus unverified dates. Probe If-None-Match and simulate 304, redirects, errors, encoded and unknown-size bodies. | Node fixtures and local Workers | Controlled metadata and actual response headers | Codex | Only reliable matches give partial content. Other conditions survive, unsafe bodies stay intact and 206 has no stale body digest. | Use fixtures for variants the binding cannot produce. Flag any unsliceable actual MP4 and withhold pass. |
| AC-002 | SCN-005 | Overlap two offset reads, stop a third early, inject premature EOF and then fetch the complete film. | Node fixtures and local Workers | Concurrent local requests, controllable reader | Codex | Correct independent bytes, cancelled upstream, rejected truncated transfer and unchanged full digest | Reproduce using controlled streams and recheck real successful transfers. Retain any unresolved failure. |
| AC-002 | SCN-006 | Inspect exact routing, send a range with a query string, replay the SCN-001 static sample and check a near-match filename and non-GET fallback. | Candidate Wrangler | Same baseline paths and local configuration | Codex | Only the film receives custom range processing. Other responses retain expected status and content except approved homepage copy. | Isolate configuration or pass-through changes and repeat before QA. |
| AC-003 | SCN-007 | Follow a 206 with full GET and HEAD with and without Range. Compare to the source file. | Candidate Wrangler | Local HTTP and original MP4 | Codex | 200, video/mp4, N, Accept-Ranges bytes, intact cache policy and validators, matching full hash and empty HEAD | Resolve header, cache or file mismatch before QA. |
| AC-004 | SCN-008 | Run test:landing, mutate the rendered command order in memory and compare visible #setup with INSTALL.md and the guide URL. | Built page and local browser | Read access to installer guide and build | Codex | Correct intro passes, old or reversed mapping fails, and alternative paths include Copilot. No installer is invoked. | Recover the built section or guide. Keep label verification open until both agree. |
| AC-001 | SCN-009 | Load the homepage with a fresh browser context. Inspect active media URL, response and seekable bounds, then operate the timeline. | Local Workers, both widths | MP4-capable browser, local server | Codex | Correct URL, usable interval spanning both targets and corresponding visible frames | Try another available compatible browser. Report missing coverage and withhold playback success if no effective seek. |
| AC-001 | SCN-010 | Pause near the start. Use the timeline to select about 10 s then 4 s. Observe each position, then press Play. | Local Workers, both widths | Loaded film and visible native controls | Codex | End card then release scene with matching time. Each pause holds. Playback advances from about 4 s. | Retry with visible controls. Treat stale frames or automatic resume as defects. |
| AC-001 | SCN-011 | Repeat the two selections while playing. Observe time immediately after each selection and once more before the end. | Local Workers, both widths | Active playback and timeline access | Codex | Frames follow both changes and elapsed time continues without another click | Capture the stalled state, correct the cause and repeat both directions. |
| AC-003 | SCN-012 | Check muted inline start, blocked autoplay and reduced motion. Start manually, pause, enable captions at 10 s, toggle sound, finish and replay. | Local browsers, both widths | Motion and autoplay settings, poster and caption assets | Codex | Manual modes wait with Play available. The visible caption reads “Speed meets control.” Sound state changes and replay restarts. | Use available browser policies, distinguish mute state from audible proof and record missing modes for QA. |
| AC-003 | SCN-013 | Block only the film in the local browser, use Install AGDF and inspect View on GitHub, remove the block, reload and play. | Isolated local browser context | Per-request interception and reset | Codex | Setup anchor and repository destination remain reachable. Restored playback works. | Use a local failed-media fixture and document any untested recovery. |
| AC-002 | SCN-014 | Repeat the range, unsatisfiable, HEAD, full and static sample checks from SCN-003, SCN-006 and SCN-007 on the public URL. | https://agdf.iself.eu/ | Published candidate, public read access and local oracle | Website maintainer | Public headers and bytes, date, digest and any verified deployment reference | Leave public verification pending until publication or access. Investigate stale delivery before claiming a live fix. |
| AC-001 | SCN-015 | Repeat SCN-009 to SCN-011 on the public homepage. | Public browsers, both widths | Published candidate and working public media | Website maintainer | Actual public frames, times, play state and origin | Record missing live playback proof and retest after availability. |
| AC-003 | SCN-016 | Repeat SCN-012 and check the visible homepage links on the public version. | Public browsers, both widths | Published candidate, read access and motion settings | Website maintainer | Observed public start, controls, captions, replay and destinations | Preserve missing public states and repeat when available. |
| AC-004 | SCN-017 | Compare the published setup with SCN-008 and open the guide. | Public homepage and guide | Published candidate and public read access | Website maintainer | Correct labels, both commands and guide destination | Keep public copy verification open until the expected version can be observed. |

Complete the local scenarios before technical QA. Reference the same observations in the existing UX fidelity review for AC-001, AC-003 and AC-004. Verify applicable CI for the submitted revision before merge via the pages stage in `scripts/verify-ci.mjs` and the repository checks. There is no identified nightly proof of public playback. The operator's release decision is separate. SCN-014 through SCN-017 support a subsequent live claim only.

## Planning Decisions

| Decision | Source | Status | Resolution | Owner |
|---|---|---|---|---|
| Which environment demonstrates the repair? | TP | resolved | Use Node for repeatable edge cases and the local Workers server for actual bytes and browser interactions. Keep public verification conditional on publication. | AGDF website maintainer |
| Where should regression checks run? | TP | resolved | Extend the existing pages test:landing path for deterministic checks. Retain the real local server and browser evidence in the Run. | AGDF website maintainer |

## 4. Brownfield Scope

Recheck pages/wrangler.jsonc, pages/src/pages/index.astro, pages/public/assets/agdf.mp4 and its poster and captions, pages/src/data/site.ts, INSTALL.md, pages/package.json, the pages test scripts and the CI pages commands before changes. Reuse the browser's state and existing setup section. Use the project brand source identified in SD section 2 for frame and label observations. The SD contains no deferred planning decision.

## 5. Out Of Scope

No recut, player redesign, installer execution or modification, site-wide worker-first setting, storage migration, new package, automated publication or change to release policy.

## 6. Risks And Blockers

A wrong byte, stale frame, changed full file, inaccessible control or incorrect command mapping requires correction and targeted re-verification. Missing essential local observations remain QA gaps. Preserve the affected checks and expand them if a failure crosses interfaces. Worker quota exhaustion can interrupt the film. Do not exhaust a live quota to test it. Use the local isolation check instead. Public content was visible before the earlier PR merged and the Cloudflare session expired. Confirm the deployment source separately where available. Never infer it from a commit, a matching film digest or a green CI result.

## 7. Next Step

Review this task and test plan and approve only with:

`Approval: TP`

## AGDF Approval Summary (de; source=en)

- Zuerst prüfe ich, ob die neuen Tests beide bisherigen Fehler erkennen. Dann korrigiere ich die Auslieferung der MP4 und den ersten Satz zur Installation.
- Ich vergleiche die angeforderten Ausschnitte mit der Originaldatei. Auch gleichzeitige und abgebrochene Abrufe, ungültige Startpositionen und der vollständige Film werden geprüft.
- Auf breiten und schmalen Bildschirmen spule ich im pausierten und im laufenden Film auf Sekunde 10 und zurück auf Sekunde 4. Bild, Zeit und Wiedergabe müssen zusammenpassen. Ich prüfe auch manuellen Start, Ton, Untertitel, Wiederholung und die Links bei einem Videoausfall.
- Die Seite muss zuerst Codex und dann Claude Code nennen. Der Test muss den bisherigen falschen Hinweis und vertauschte Befehle erkennen. Der Link zur vollständigen Anleitung bleibt erhalten.
- Ich prüfe den korrigierten Stand zunächst lokal mit Cloudflare. Die Freigabe umfasst keine Veröffentlichung. Die Prüfung auf agdf.iself.eu folgt nach der Veröffentlichung und bleibt bis dahin offen.