# Code Review: Replace the Codex continuation boot boundary with a version rule

Gate: CR
Reviewer: Claude (agent)
reviewed_at: 2026-11-28

## Run

- run_id: run-cce016cb-b5f1-41d5-a13d-2704a8c01bf7
- related_tp: .agdf/control/runs/run-cce016cb-b5f1-41d5-a13d-2704a8c01bf7/documents/TP.md
- reviewed commits: 08970e9b on #84 (`git diff e6ad49f5 08970e9b`, 26 source files, 89 insertions, 691 deletions); merge commits 8a1ea8c4 on #85 and 5a739793 on #86 (conflict resolutions only)

## Scope

The full source diff of 08970e9b: handoff store (`codex-continuation.js`), dispatcher and cockpit pass-through, executable claim writer and installer, launcher and data root inspection (`plugin-runtime.js`), runtime inventory (`plugin-provenance.js`, `sync-plugin-runtime.js`, `compile-mcp-worker-runtime.mjs`), Companion UI states, native probe, and all changed tests. For the merge commits: the resolved conflicts in `packages/cli/scripts/package-contents-test.js` and `packages/cli/package.json`, plus a search of the merged trees for remaining boundary references.

## Findings

No defect, regression or security finding.

Checked in particular:

- `inspect` returns `status(seen.record)` when the record is absent or aged; `status(null)` returns `ready`, the same result the removed boundary gave when no older generation existed. A blocked foreign record still returns `unavailable`.
- `reserve` and `publish` keep the eligibility check and the lock-bound read/check/write; only the boundary call between them is gone. `claim` (ordinary continuation) was never gated and is unchanged.
- `readRecord` treats schema 1 like any other non-schema-2 content: `foreign` with its file time, so it blocks Companion starts until it is older than `HANDOFF_BOUNDS.pending` and is then removed on access. Links and other file types are still never judged or removed.
- Removed imports (`realpathSync`, `resolve`, `readSystemBootId`, boundary module) have no remaining use in the changed modules; `realpathSync` stays imported where it is still used (`mcp-dispatch-runtime.js:46`, `plugin-runtime.js:105,407`).
- `acquireMcpExecutableClaim` writes main's schema-1 body; retention reads only claim presence, so retained schema-2 claims of development builds stay harmless.
- `inspectPluginMcpDataRoot` still accepts and the retirement still removes `mcp/executable-boot-boundary.json` through the module-local constant.
- `dispatcherEntries` no longer selects `system-boot.js`; no released image contains the file (Brownfield Review release evidence), and the runtime integrity check passes for the rebuilt payload.
- The probe now passes the attempt id string, matching `claim(scope, attemptId, eligible)` at `codex-continuation.js:190` and the dispatcher caller at `mcp-dispatch-runtime.js:114`.
- UI: `ContinuationState` is the five service states; the reply mapping no longer synthesizes `legacy` states; the action keeps `pending`/`running` against a transient `unavailable`.
- Merge resolutions: #85 keeps `read-cockpit-events.js` in the cockpit list, #86 keeps `read-companion-events.js` in the core list and `companion-journal-contract-test.js` in the run-view test list; both drop only the boundary entries. A search of both merged trees finds only the tolerance constant and its test.

## Re-verification After Fixes

Not applicable: no finding required a fix.

## Missing Evidence

- Browser case SCN-009 (SCN-V05) is not executable locally on Windows (fixture build `UNRESOLVED_ENTRY`); CI on #84, #85 and #86 provides it.

## Risks

- Accepted trade-off from the Brownfield Review: a still running development build of #84 with schema-1 handoff records can coexist for up to 10 minutes; the Run revision check rejects a stale second write.

## Normalized Findings

| finding_id | gap_type | routing_target | gap_status | evidence | required_next_step |
|---|---|---|---|---|---|

No normalized finding.

## Required Next Step

Clean Implementation Review for the same scope.

## Decision

- decision: pass
