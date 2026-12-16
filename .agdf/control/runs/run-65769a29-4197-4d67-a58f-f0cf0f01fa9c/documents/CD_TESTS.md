# CD+Tests: Homepage seeking and installer guidance

Date: 2026-12-16
Owner: Codex
Basis: approved TP, SD and PRD, preparation pass in BROWNFIELD_ANALYSIS.md
Candidate: working changes on d3f105e9c472268c25aaaf80b6bb87665d9db956, codex/homepage-video

## Implementation

- T-001 and T-003. The original HTML passed command presence checks but failed the added introduction assertion with “Codex and GitHub Copilot”. pages/src/data/site.ts now pairs the existing Codex and Claude Code commands in order. pages/scripts/landing-page-test.mjs checks the rendered section, rejects the obsolete agent and reversed commands, and verifies the guide. Installer code and INSTALL.md are unchanged.
- T-002. pages/wrangler.jsonc adds the exact worker-first path /assets/agdf.mp4 and same-build ASSETS binding. pages/worker.mjs handles single ranges in the current deployment. The local binding omitted Content-Length even when present on the wire. pages/astro.config.mjs measures the finished clip and supplies that size on this asset via dist/_headers. The Worker removes this internal header even on 304. A complete interval reuses the native stream. Partial responses stop at the requested byte through FixedLengthStream. No second clip, storage or client change. pages/package.json runs pages/scripts/video-range-test.mjs in test:landing.
- T-004. macOS, Node 22.22.3, Wrangler 4.114.0 local at 127.0.0.1:8789. The offline npm launcher had no matching registry metadata, so the installed binary at that exact version was used. SHA-256 of dist/index.html e3b169c605a6cfef6be57cf95ace4272b0d9ba3da7a155b9c2674fa3bc31412c, Worker 46750f56ddeece2352d0f8f0bc3145b5a9bf6e05243a1444e4167ea1098d0010. No publication.

## Verification

- SCN-001 and SCN-002. New probes rejected the original server response (200, 6,933,136 bytes for 0–1) and original setup as intended. The original poster, captions and two 404 responses supplied static references.
- SCN-003 through SCN-007. Node assertions and Wrangler HTTP probes compared bodies with independent reads of pages/public/assets/agdf.mp4. For N=6933136, 0-1 and 4096-5119 yielded 206 with 2 and 1024 exact bytes. Both 6933132- and -4 gave the same last four. 6933134-9999999 clamped to two and an oversized suffix gave all N with 206. Out-of-file, very large starts and -0 returned empty 416 with bytes */6933136. Reversed, malformed, unknown and multiple ranges returned full 200. Varying query string preserved the two-byte result. Matching strong If-Range returned 206, stale or weak returned 200, If-None-Match produced 304. Controlled fixtures covered date strength, redirects, failures, unavailable length, encoded delivery, early EOF and cancellation.
- Three overlapping ranges matched their source slices. Client cancellation of a long subrange was visible in local Wrangler as “Network connection lost”. The next request succeeded. The stream fixture confirmed upstream cancellation. A full-span request now reuses the original stream. No such error appeared during the final four normal seek runs. HEAD with and without Range gave 200, length N and no body. A subsequent full GET retained video/mp4, validator, cache policy and SHA-256 0ffc803997a4a8e93197cf6c7570b171750ad97a17c9ccfbf84cbeefcba3a529. Poster and VTT hashes matched baseline. Absent path and agdf.mp4x stayed empty 404. Non-GET pass-through checked by identity in Node.
- SCN-008. Compared rendered #setup with INSTALL.md rows 58, 60 and 61. The “Use the first command for Codex and the second for Claude Code.” lead matches the codex then claude lines and “See every installation path” still resolves to the repository guide. Neither command was executed.
- SCN-009 through SCN-011. Chrome 159.0.8154.59 and WebKit 27.2 desktop browsers used the actual visible timeline with 1440 × 900 and 390 × 844 CSS viewports. Both engines reported a seekable 0–12.25 seconds. The selected frames visibly changed from the AGDF end card to the illuminated RELEASE button. Each paused sample held, Play resumed near four seconds and both running seeks progressed.

| Browser / width | Paused forward / backward (s) | Resumed (s) | Playing forward (s) | Playing back (s) |
|---|---|---|---|---|
| chrome1440 | 10.07 / 3.96 | 4.3 | 10.16 to 10.42 | 4.17 to 4.5 |
| chrome390 | 10.12 / 3.93 | 4.26 | 10.23 to 10.47 | 4.15 to 4.41 |
| webkit1440 | 10.07 / 3.92 | 4.27 | 10.19 to 10.56 | 4.18 to 4.54 |
| webkit390 | 10.18 / 3.9 | 4.23 | 10.31 to 10.64 | 4.16 to 4.49 |

- SCN-012. Both engines at both widths started inline and muted with normal motion. With reduced motion a single visible player waited at zero with the poster. User Play, mute off and on, visible English “Speed meets control.” cue, end and replay succeeded. Mute state was checked, not acoustic fidelity. Chrome with imposed autoplay restriction waited at zero and advanced to 0.74 s after Play. An artificial script-disabled sandbox also disabled WebKit controls, so it was unsuitable for isolating autoplay. A local native WKWebView with mediaTypesRequiringUserActionForPlayback set to all, unchanged HTML and autoplay present, stayed paused at zero at both widths, then advanced to 1.00 and 1.02 s on user clicks.
- SCN-013. With only the film blocked in isolated contexts, readyState remained zero. Install AGDF navigated to #setup, View on GitHub retained the correct visible link, and removing the block and reloading restored playback in all four cases. Browser measurements and screenshots were inspected locally. Normal seeks and reduced-motion tests were repeated on the final stream optimization. The blocking and setup evidence remains applicable because the page markup, failure path and full bytes did not change.
- npm --prefix pages run check (14 files, zero errors, warnings or hints), test:landing (1,735 words, image budget, script-free structure, mutation and range checks), test:public-documents and git diff --check all passed. A pre-existing Browserslist age notice was non-blocking.
- T-005, SCN-014 through SCN-017 are post-publication only. Public verification and deployed identity remain pending. A candidate CI run is required before merge. No physical phone, independent user acceptance, publication or approval is implied.

## Decision
- decision: pass
- basis: All 13 applicable local scenarios passed for the two bounded corrections. Live verification remains separate under the approved TP.