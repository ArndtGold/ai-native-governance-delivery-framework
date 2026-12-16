# Task Plan Review: Homepage film and installation

Owner: Codex
Date: 2026-12-16
Basis: TP.md sections 1–3, PRD.md, SD.md, BROWNFIELD_ANALYSIS.md, CD_TESTS.md and CODE_REVIEW.md. Reviewed actual local behavior on the build and Worker identified in CD_TESTS.md. No priority labels added.

## TP Coverage

| task_id | status | evidence | missing_evidence | QA impact |
|---|---|---|---|---|
| T-001 | fully_done | AC-002 and AC-004 done, high confidence. SCN-001 and SCN-002 detected the full response and original incorrect pairing on the old build. | None for baseline | Both defects reproduced before their fixes. |
| T-002 | fully_done | AC-002 done locally, high confidence. SCN-003 to SCN-005 verify exact slices, validators, malformed input, overlaps, early EOF and cancellation with Node fixtures and local Wrangler. | No local gap | Confirmed actual bytes against the original MP4 and independent follow-up requests. |
| T-003 | fully_done | AC-004 done locally, high confidence. SCN-008 paired the rendered section with INSTALL.md and rejected both mutations. | No local gap | Preserved installer behavior and alternatives link. |
| T-004 | fully_done | AC-001 through AC-004 done locally, high confidence. SCN-006 to SCN-013 cover route comparisons, full hash, both player states and widths, recovery, rendered labels and the pages suite. | No local gap | CD_TESTS.md records before/after times, playback state and visible frames. |
| T-005 | not_done | AC-001 through AC-004 public repeat not_verifiable until publication. SCN-014 through SCN-017 explicitly depend on separate publication under TP sections 1 and 3. | Public candidate, release identity if available, HTTP and browser observations | Future release check only. No live success claim and no publication as part of local QA. |

## UX Intent Fidelity

| prd_criterion | working_mode_state | task_id | visible_evidence | fidelity_status | gap_type |
|---|---|---|---|---|---|
| AC-001 | Paused and playing, forward, reverse and resume | T-004 | In Chrome and WebKit at 1440 and 390 CSS pixels the end card appeared at 10.07–10.18 s paused, the RELEASE control at 3.90–3.96 s. Paused samples held. The live timeline advanced after both running seeks. CD_TESTS.md records four paired observations. | fulfilled | none |
| AC-003 | Muted start, manual start, replay, caption, failed media and recovery | T-004 | The poster remained available at zero with reduced motion. User Play worked with automatic playback restricted in Chrome and native WebKit. Visible subtitle and mute toggle, replay and accessible home links during simulated failure were exercised in both layouts. | fulfilled | none |
| AC-004 | Selecting an agent and following the complete guide | T-003 | The rendered lead names Codex first and Claude Code second. The terminal block shows the respective codex and claude lines and See every installation path targets INSTALL.md. | fulfilled | none |

## Summary

- fully_done: T-001, T-002, T-003 and T-004. All 13 local scenarios fulfilled. AC-002 is an HTTP criterion with direct byte evidence.
- partially_done: none.
- not_done: T-005, strictly post-publication. The approved PRD permits pending public evidence where publication or access is unavailable.
- out_of_scope_changes: none. The build supplies the actual size to the same asset response as necessary for SDD-002 where Wrangler omits Content-Length.
- risks: Public deployment selection, quota and eventual CI remain visible. There is no outstanding Context Graph action or material pre-QA gap.
- required_next_step: Continue the required quality reviews for the tested local candidate.

## Decision
- decision: pass
- basis: All tasks due before technical QA have direct evidence. No approval or deployment inferred.