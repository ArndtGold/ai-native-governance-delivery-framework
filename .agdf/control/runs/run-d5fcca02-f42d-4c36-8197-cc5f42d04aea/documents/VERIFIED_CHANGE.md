# Verified Change: AGDF hero video

Status: executed

## Record

- status: executed
- related_ur: .agdf/control/runs/run-d5fcca02-f42d-4c36-8197-cc5f42d04aea/documents/UR.md
- escalation_target: structured_slice
- canonical_owner: pages/src/pages/index.astro
- allowed_source_paths: pages/src/pages/index.astro, pages/public/assets/agdf.mp4, pages/public/assets/agdf.en.vtt, pages/src/styles/global.css, pages/scripts/landing-page-test.mjs
- allowed_derived_paths: pages/public/assets/agdf-poster.jpg
- prohibited_impacts: none
- propagation_command: ffmpeg -y -loglevel error -i pages/public/assets/agdf.mp4 -ss 1.75 -frames:v 1 -vf scale=1280:720:flags=lanczos -q:v 3 pages/public/assets/agdf-poster.jpg
- validation_commands: npm --prefix pages run test:landing, npm --prefix pages run check, node pages/scripts/public-documents-test.mjs, shasum -a 256 pages/public/assets/agdf.mp4 pages/dist/assets/agdf.mp4
- baseline_commit: 0ab28b49b8e65558e8935936c79490c9c0542664
- baseline_tracked_paths: none
- baseline_untracked_paths: .agdf/control/runs/run-d5fcca02-f42d-4c36-8197-cc5f42d04aea/RUN_STATE.md, .agdf/control/runs/run-d5fcca02-f42d-4c36-8197-cc5f42d04aea/control/presentations/ea48b915-049f-4717-9b4a-01ea25d629ec.document, .agdf/control/runs/run-d5fcca02-f42d-4c36-8197-cc5f42d04aea/control/presentations/ea48b915-049f-4717-9b4a-01ea25d629ec.json, .agdf/control/runs/run-d5fcca02-f42d-4c36-8197-cc5f42d04aea/documents/BROWNFIELD_REVIEW.md, .agdf/control/runs/run-d5fcca02-f42d-4c36-8197-cc5f42d04aea/documents/UR.md
- execution_changed_paths: .agdf/control/runs/run-d5fcca02-f42d-4c36-8197-cc5f42d04aea/documents/VERIFIED_CHANGE.md, pages/public/assets/agdf-poster.jpg, pages/public/assets/agdf.en.vtt, pages/public/assets/agdf.mp4, pages/scripts/landing-page-test.mjs, pages/src/pages/index.astro, pages/src/styles/global.css
- execution_scope_status: pass
- validation_status: pass
- propagation_status: pass

## Brownfield Selection

- mode: post_ur_review
- decision: verified_change
- scope_reason: One static Astro homepage owns this bounded media substitution. The supplied clip, local playback markup, associated styling, accessibility assets and landing assertions are scoped to that page and can be verified by build, asset identity and browser checks. Its two primary actions are unchanged.
- evidence: .agdf/control/runs/run-d5fcca02-f42d-4c36-8197-cc5f42d04aea/documents/BROWNFIELD_REVIEW.md, pages/src/pages/index.astro, pages/astro.config.mjs
- context_graph_impact: none
- context_graph_reconciliation: not_applicable
- context_graph_required_action: none
- context_graph_gate_effect: none
- context_graph_evidence: Static homepage content within the existing page owner.
- memory_target: scope_artifact
- memory_reason: This media choice is specific to the approved homepage.
- memory_refs: .agdf/control/runs/run-d5fcca02-f42d-4c36-8197-cc5f42d04aea/documents/UR.md

## Eligibility Assertions

| Condition | Evidence | Status |
|---|---|---|
| Exactly one canonical owner | The home section of pages/src/pages/index.astro owns the media slot. | pass |
| Source and derived paths are bounded | The six listed paths cover the page, local media, poster, captions, styling and the existing landing test. | pass |
| No gate, permission, security, persistence, architecture, external API, CLI or release impact | The site is static, with local assets and browser-native controls. Existing header and primary actions are retained. | pass |
| Deterministic propagation is defined when derived paths exist | The command above extracts the poster from the selected MP4. Astro copies the public files into ignored build output. | pass |
| Deterministic validation is defined | Verify the built hero contract, type checks, public documents and the approved SHA-256 0ffc803997a4a8e93197cf6c7570b171750ad97a17c9ccfbf84cbeefcba3a529. | pass |
| Candidate paths are clean at baseline | The Git baseline contains only this Run's own control files. | pass |

## Execution Evidence

- Replaced the public MP4 with the selected 12.25-second 1920 × 1080 cut. The source, public file and built asset share SHA-256 0ffc803997a4a8e93197cf6c7570b171750ad97a17c9ccfbf84cbeefcba3a529. Extracted the 1280 × 720 poster at 1.75 seconds with the recorded FFmpeg command.
- The hero retains the header logo, title, copy and both links. It shows a single native player at a time. The automatic source requires no motion preference. The manual player starts with a poster and no preloading. Both are muted, inline, captioned and replayable. Narrow players provide extra space below the full 16:9 picture so controls clear the opening title.
- All four validation commands passed. Astro built four routes, checked 13 files with zero errors, warnings or hints, and passed the landing, No-JS, asset and public document assertions. Git diff whitespace check passed.
- Tested the local production build in Chrome at 320, 390 and 1440 pixels and WebKit at 390 and 1280 pixels. Verified muted inline playback, pause, five English caption cues, replay, one visible player and no horizontal overflow. Chrome and WebKit with reduced motion made no MP4 request before manual play. Reviewed screenshots of the mobile title with controls visible.
- In a separate Chrome test, suppressed autoplay in the test response and used simulated touch to start, unmute, mute and pause. Checked the installation anchor and GitHub destination. At 320, 375, 430 and 768 pixels the film followed the copy. At 1024, 1200, 1280, 1366 and 1440 pixels it appeared to the right.

## Mini-Closeout

- delivered: Selected MP4, poster, captions, responsive homepage placement, native controls and landing tests.
- intentionally_not_delivered: Publication is outside the approved scope.
- escalation_result: none
- residual_risk: Phone layouts and touch were emulated. Autoplay and native controls vary by browser and device settings.
- next_step: Submit the homepage video change for review in a draft pull request, as requested by the maintainer.
