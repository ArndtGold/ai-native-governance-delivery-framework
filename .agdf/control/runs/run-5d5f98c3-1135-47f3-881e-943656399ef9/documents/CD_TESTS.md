# CD+Tests: Meet PIT on the AGDF homepage

Date: 2026-12-18
Owner: Codex
Scope: Approved TP T-001 through T-005, local Pages only.

## Decision
- decision: pass

## Delivery and evidence

Local evidence directory: /Users/arndtgold/.codex/visualizations/2026/12/18/01a289e0-d92a-7340-814f-31562cda6424/output/Meet-PIT-Pages. The tested working tree is based on e5ef944e. Its Pages source, asset and build SHA-256 manifest is sha256.txt (sha256:89cedc360d8a3443f291d74dad82fe75194f7cdf341f9b174d5650dedd9f68c3). The original agdf.mp4 still hashes to 0ffc803997a4a8e93197cf6c7570b171750ad97a17c9ccfbf84cbeefcba3a529. Prior plugin changes were left in place. Local tools were Node 22.22.3, Wrangler 4.114.0 on loopback and Chrome 159.0.8154.108 through Playwright on macOS. No deployment, external service, human acceptance or native host qualification.

Implemented the shared media list and two local web variants, static MeetPit section, menu and installation layout adjustments, single playback module and exact Worker routes. Test owners remain pages/scripts/landing-page-test.mjs and video-range-test.mjs.

- T-001 / SCN-006. FFmpeg copied video and audio without encoding. Compare Meet-PIT-EN.mp4.hash with en.mp4.hash and the corresponding DE pair. Both stream comparisons passed. en.log and de.log show 480 frames, 24 fps, 20 s, 1920×1080 and stereo AAC. No embedded timed text in web files. Both poster and VTT pairs passed cmp. Ten ordered cues each span 0.055 to 19.958 s. The audio introductions were listened to from built files in both languages.
- T-002 / SCN-001, 004, 005. The exact order, two header menus, original hero, text, script exception, negative mutations, language files and setup anchor passed. The first test counted the footer. Its selector now targets the actual two header menus. In Chrome with module and MP4 requests blocked, the entire explanation, both host instructions and four direct links remained usable. HEAD resolved all four. See fallback.png. INSTALL.md and cockpit-contract.js match the guidance. The installation jump reached #setup.
- T-003, T-005 / SCN-002, 003. Initially the existing installation command stretched a 360 px page to 385 px. After applying grid-cols-1 to the setup grid, document width equaled viewport at 360, 390, 768, 1023, 1024, 1279, 1280 and 1440. Header 63–64 px, heading top 149–184 px after jumps. Links switched at 1024, full desktop brand at 1280. Escape restored menu focus, selection dismissed it, Tab reached English. See pit-360.png, render-768.png, render-1024.png and render-1440.png.
- T-003, T-005 / SCN-007, 008. Zero PIT MP4 requests on entry. Radio changes by keyboard and touch reset to a paused poster at zero, re-selection retained 14.5 s, and a delayed failed DE request did not affect the later EN selection. One caption track, one active cue at both 1 and 14.5 s for each language. See captions-en-1.png and captions-de-14.5.png. The surrounding copy stayed English.
- T-003, T-005 / SCN-009. Opening film muted and playing when in view with normal motion, paused with reduced motion. Starting the other film in either direction paused the first. All three reached 5 s, end and replay (12.25, 20 and 20 s). A single right arrow moved the short film by 0.2 s, so the initial test assumption of over two seconds per key was wrong. Repeated keys advanced playback while paused. Native keyboard start, pause and seek passed for all three. Emulated phone taps paused and sought to 7.007, 11.440 and 11.440 s. Mobile autoplay was checked with the hero in view after an initial offscreen wait timed out.
- T-003 / SCN-010, 011. Blocked EN video twice, observed repeated Retry film, usable language choice and fallback links (error.png). Third request restored paused playback with focus and subsequent Play. Separately failed a VTT, retried just captions and observed one showing track with the correct English cue at unchanged 7.6 s. Playback resumed.
- T-004, T-005 / SCN-012, 013. Node tests checked built sizes, route mutations, existing validators, failure, cancellation and passthrough. Local Worker HEAD returned sizes 6933136, 18026509 and 18014113. All nine 1024-byte initial, midpoint and suffix requests matched local slices with 206 and exact lengths. Each out-of-bounds offset returned 416 with the matching total. Stale If-Range returned 200 with correct full bytes. Server stopped after verification.

## Verification boundaries

All three final npm --prefix pages run commands passed. See final-check.log (check, zero errors, warnings or hints), landing.log (test:landing, 1868 words below 2200 and 1676236 image bytes below 8570997) and public-documents.log (test:public-documents). git diff --check -- pages and node --check pages/public/assets/meet-pit.js passed. No current unresolved scenario failure. The page exceeds the aspirational 1800-word target by 68 words. Touch is emulated. Physical phones, other browsers, remote CI, production, native host interaction and user approval were not tested or inferred.
