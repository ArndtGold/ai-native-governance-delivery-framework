# Brownfield Analysis: Meet PIT on the AGDF homepage

Status: done
Date: 2026-12-18
Reviewer: Codex

## Brownfield Analysis

- mode: pre_implementation_analysis
- mode_slice_decision: structured_slice
- required_next_gate: none
- scope: Approved TP T-001 through T-005 for this local homepage. PRD and SD cover all five criteria. No change to product authority or route.
- evidence: At e5ef944e Pages has no pre-existing local changes. Preserve unrelated edits including the earlier PIT naming work. All six UR §6 files are available. The hero MP4 still hashes to 0ffc803997a4a8e93197cf6c7570b171750ad97a17c9ccfbf84cbeefcba3a529. The brand file still matches the approved SD.
- transparency: Planning prerequisites and owner boundaries are intact. The work needs the approved tests and subsequent reviews. This assessment supplies no evidence of implemented behavior.
- missing_evidence: none for the implementation path. Browser and local Worker results will depend on the built revision.
- current_coverage: partially_done. Existing hero, shared menus, tokens and range service are present. No PIT section, PIT media or controller exists under Pages yet.
- reuse_strategy: extend the existing Astro page, hero playback and dedicated Worker route. Keep one local enhancement module, shared configuration and static host instructions.
- risks: A fifth link crowds the md header. A second film can overlap hero autoplay. Stale loads can revive captions. The present page and range tests assume seven sections, no script and one MP4.
- context_graph_impact: link_only. [Brand-guided UX](../../../CONTEXT_GRAPH.md#cg-brand-guided-ux) still applies. No change in ownership.
- required_next_step: After recorded completion and gate-check, proceed to CD+Tests using the approved TP.

## Decision
- decision: pass

## Implementation path and regression coverage

| Tasks | Existing owner and finding | Minimal action and verification |
|---|---|---|
| T-001 | Supplied media include both timed MP4 text and VTT. Original assets must remain intact. | Copy only H.264 and AAC into local web containers, copy both sidecars, and verify stream identity, timing and language under SCN-006. |
| T-002 | pages/src/data/site.ts feeds both menus in pages/src/pages/index.astro. The gap before outcomes follows the control loop. Global styles own motion, focus and offset. INSTALL.md and cockpit-contract.js own host semantics. | Extend shared copy, insert one component, preserve read-only guidance and the existing hero. Use the approved breakpoints and inspect the fallback. SCN-001, 002, 004, 005. |
| T-003 | The zero-script assertion in pages/scripts/landing-page-test.mjs conflicts with the newly approved interactive behavior. The two hero players are selected by motion preference. | Allow only the approved local module, keep the static fallback and negative fixtures, coordinate actual play events and dispose old players. Check focus, delayed loads, one track and independent recovery via SCN-003 and 007–011. |
| T-004 | pages/astro.config.mjs, pages/worker.mjs and pages/wrangler.jsonc currently select only /assets/agdf.mp4. The stream and validators already handle seeking. | Share exact paths and per-file sizes, keep the handler and methods, compare the explicit routes independently in pages/scripts/video-range-test.mjs and verify real local responses. SCN-012 and 013. |
| T-005 | pages/package.json runs the Astro check and builds for both landing and public-document suites. Playwright and local Wrangler are available. | Run these checks, verify the integrated browser scenarios on the local Worker, and retain visible results and limitations. No plugin, public route contract, persistent data or deployment change. |
