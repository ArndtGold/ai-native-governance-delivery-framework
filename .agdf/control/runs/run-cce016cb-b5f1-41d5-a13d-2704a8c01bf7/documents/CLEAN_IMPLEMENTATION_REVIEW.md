# Clean Implementation Review: Replace the Codex continuation boot boundary with a version rule

Gate: QA
Reviewer: Claude (agent)
reviewed_at: 2026-11-29

## Run

- run_id: run-cce016cb-b5f1-41d5-a13d-2704a8c01bf7
- related_sd: .agdf/control/runs/run-cce016cb-b5f1-41d5-a13d-2704a8c01bf7/documents/SD.md
- reviewed commits: 08970e9b on #84; merge commits 8a1ea8c4 on #85 and 5a739793 on #86

## Scope

Structural integrity of the slice against the approved SD: single source of truth for the Companion start decision, removal completeness, absence of parallel structures, and the retained data root tolerance.

## Assessment

- Single owner: the handoff store `codex-continuation.js` is again the only place that decides a Companion start. The second decision point (`predecessorsClear` plus `executable-boot-boundary.js`, with its own walk over `mcp/generations` using bounds duplicated from the store) is gone, which removes the parallel structure named in the Brownfield Review.
- Version rule by reuse: no new mechanism was added. The schema-1 shortcut was dropped so that the existing `foreign` path (block until older than the longest handoff bound, then remove on access) covers every non-schema-2 record. `current()` has one branch fewer; `inspect`, `reserve` and `publish` each lost exactly the boundary call.
- Return to known states: `package.js` and `install-local-plugin.js` are byte-identical to main (6e166cab); `companion-continuation.ts`, `CompanionContinuationAction.tsx`, `compile-mcp-worker-runtime.mjs` and `safety.test.js` are byte-identical to 450221f5. `codex-continuation.js` differs from 450221f5 only by the planned version rule (4 lines: comment, schema-1 shortcut, `current()` branch).
- Removal completeness: the boundary module, its test, the boot id reader, the inventory entry and conditional branch, the worker compile block, the claim fields, the checkpoint calls and the UI states are removed together; no orphaned import or dead option remains in the changed modules. The repository search finds only the planned tolerance constant (`plugin-runtime.js:12`) and its test.
- Retained tolerance: `EXECUTABLE_BOOT_BOUNDARY_NAME` is module-local in `plugin-runtime.js` with a comment naming why it exists; it only lets inspection and retirement accept a leftover file of development builds. Its exit condition is the retained debt entry of the Brownfield Review (no development build of #84 with that file remains).
- Unchanged qualification: `CODEX_CONTINUATION_OBSERVATIONS` keeps its nine observations; `predecessor_excluded` stays as decided by source revision aa3e1318.
- Tests follow the design rather than the removed mechanism: the predecessor tests were replaced by retained-claim tests that assert the new behavior (a retained older claim never blocks), the SCN-004 test pins young and aged schema-1 and schema-3 records, and the browser case SCN-009 pins the aging in the UI.
- Merge resolutions keep both sides' intent: #85 and #86 keep their own companion file lists (`read-cockpit-events.js`, `read-companion-events.js`) and drop only the boundary entries.

## Normalized Findings

| finding_id | gap_type | routing_target | gap_status | evidence | required_next_step |
|---|---|---|---|---|---|

No normalized finding.

## Decision

- decision: pass
