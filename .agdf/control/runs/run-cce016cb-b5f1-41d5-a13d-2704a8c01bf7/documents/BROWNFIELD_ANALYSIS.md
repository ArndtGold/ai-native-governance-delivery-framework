# Brownfield Analysis: Replace the Codex continuation boot boundary with a version rule

Gate: Brownfield Analysis
Type: Brownfield Analysis
Mode: `pre_implementation_analysis`
Status: `done`

## Run

- run_id: run-cce016cb-b5f1-41d5-a13d-2704a8c01bf7
- related_tp: .agdf/control/runs/run-cce016cb-b5f1-41d5-a13d-2704a8c01bf7/documents/TP.md
- current_gate: Brownfield Analysis
- reviewer: Claude (agent)
- reviewed_at: 2026-11-28

## Decision

- decision: pass

The approved TP maps onto existing owners without a new structure. Every change is a removal of dc68ef35 boot-boundary hunks or a one-rule change in the existing handoff store; the non-boot hunks of dc68ef35 in the same files are identified and stay. Repeated after source revision aa3e1318: the only change against the previous analysis is that `CODEX_CONTINUATION_OBSERVATIONS` stays unchanged, including `predecessor_excluded`. The working tree already implements T-001 to T-006 in this form; the renewed CD+Tests evidence re-runs every scenario.

## Scope And Owners

| Task | Owner and files | Evidence |
|---|---|---|
| T-001 | Handoff store `packages/core/lib/companion/codex-continuation.js`; admission test | `git diff 450221f5..HEAD` shows the boundary hunks (import, `legacyRuntime`, `predecessorsClear`, options, three call sites); `readRecord` returns `{ legacy: true }` for schema 1 and `current()` removes it at once |
| T-002 | `executable-boot-boundary.js` (only importers: `codex-continuation.js`, `plugin-runtime.js`, `plugin-mcp-runtime-test.js`, browser cases); `system-boot.js` (only importers: `mcp-dispatch-runtime.js`, `package.js`, `plugin-runtime.js`, `install-local-plugin.js`, browser cases and fixture); `cockpit-session.js` pass-through | `git grep` of both module names over `packages` and `scripts` |
| T-003 | `package.js` claim body (main form from 6e166cab), `plugin-runtime.js` (checkpoint call, constant, tolerance at inspection and retirement), `install-local-plugin.js` | Diffs `6e166cab..HEAD`; retention (`mcpRuntimeRetirementState`) reads only claim presence |
| T-004 | `plugin-provenance.js` (`SYSTEM_BOOT_ENTRY` and the conditional `dispatcherEntries` branch; `CODEX_CONTINUATION_OBSERVATIONS` unchanged), `sync-plugin-runtime.js`, `compile-mcp-worker-runtime.mjs`; tests `package-contents-test.js`, `safety.test.js`, mcp-server qualification test | `predecessor_excluded` was introduced by 55ed4929 and stays; `git diff 450221f5` of `plugin-provenance.js` shows no change to the observation list |
| T-005 | `companion-continuation.ts`, `CompanionContinuationAction.tsx`; `companion-continuation.test.tsx`; browser cases SCN-013, SCN-015, SCN-009 and fixture | `git diff 450221f5..HEAD` of the UI files contains only the legacy states besides the kept CompanionCard order change |
| T-006 | `scripts/native-probes/README.md` section and `codex-continuation-transport.mjs:101` | README lines 31 to 54; the probe passes `{ attemptId }` while `claim` validates a UUID string |

## Reuse

- The store's `foreign` path (block until the file time is older than `HANDOFF_BOUNDS.pending`, then remove on access) implements the version rule; no new code path.
- Claims reuse main's schema-1 body; the browser lab clock offset (`lab.advance`) already ages handoff records in SCN-010 and serves SCN-009.
- The admission fixture's `touch` helper sets file times for the aging assertions.

## Regression Risk

- Ordinary `continue_delivery`: `admitCodexContinuation` only acts on a supplied attempt id and is not edited; covered by the existing mcp-server test.
- Non-boot dc68ef35 changes in touched files (qualified-continuation default, display acknowledgement for `status`, activity changes, publication wait, native MCP startup declaration): kept; covered by their existing tests, which must stay green.
- Removing the system-boot inventory entry changes the dispatcher image digest; runtime integrity, package contents and the compatibility record detect any mismatch.
- Launcher bootstrap restriction (no Core control-state imports): the local constant keeps `plugin-runtime.js` independent of the removed module.

## Test Impact

- Replace: three predecessor tests (core), one predecessor test (mcp-server), three legacy UI tests, browser SCN-013 and SCN-015.
- Change: core SCN-004 test (schema-1 now blocks until aged, schema-3 added), browser SCN-009, plugin runtime test (leftover file written directly), retention test (schema-1 claim), package contents list, safety test owners and process-capability exception, CLI `test:companion-run-view` list.
- Delete: `executable-boot-boundary-test.js`.

## Minimal Clean Implementation Path

1. T-001 and T-006 first (independent), then T-002, T-003 and T-004, then T-005.
2. Run the touched suites after each task group; then `npm run build:prepare`, repository search, integrity, payload budget, `compatibility:record` and `compatibility:check` (T-007).
3. Commit on #84; push and merge up only after owner confirmation (T-008).

## Context Graph Impact

- context_graph_impact: `none`
- context_graph_evidence: the repository has no Context Graph (`.agdf` contains only `control`).

## Quality Outlook

- quality_outlook: Good. Small, removal-heavy slice with existing tests for every touched behavior; the main risk is a missed reference in generated copies, which the integrity and package-contents checks catch.
