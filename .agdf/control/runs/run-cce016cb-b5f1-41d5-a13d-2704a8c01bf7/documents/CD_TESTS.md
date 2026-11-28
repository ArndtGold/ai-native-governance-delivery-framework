# CD+Tests: Replace the Codex continuation boot boundary with a version rule

Gate: CD+Tests
Run: run-cce016cb-b5f1-41d5-a13d-2704a8c01bf7
Reviewer: Claude (agent)
Date: 2026-11-28
Base: agdf/pr84-continuation-locks at e6ad49f5 (uncommitted working tree)

## Decision

- decision: pass

All tasks T-001 to T-006 are implemented as planned in the approved TP (after source revision aa3e1318). The local verification of T-007 passed except the browser cases, which cannot build their test host on Windows; SCN-V05 is therefore verified in CI as the TP's unavailable_action prescribes. CI on #84, #85 and #86 (SCN-V16) follows with T-008.

## Implementation

| Task | Result |
|---|---|
| T-001 | `codex-continuation.js` restored to 450221f5 and changed: `readRecord` has no schema-1 shortcut, `current()` has no legacy branch; admission test: SCN-004 test covers young and aged schema-1 and schema-3 records, the three predecessor tests are replaced by one retained schema-1 claim test |
| T-002 | `executable-boot-boundary.js`, its test and `system-boot.js` deleted; `mcp-dispatch-runtime.js` and `cockpit-session.js` no longer pass `runtimeRoot`/`bootId`; `CODEX_SHARED_ADMISSION_PROTOCOL` removed; `test:companion-run-view` list updated; mcp-server predecessor test replaced by a retained schema-1 claim test |
| T-003 | `package.js` and `install-local-plugin.js` restored to main (6e166cab); `plugin-runtime.js` has a module-local `EXECUTABLE_BOOT_BOUNDARY_NAME`, no checkpoint call and keeps inspection and retirement tolerance; plugin runtime test writes the leftover file directly; retention test asserts the schema-1 claim keys |
| T-004 | `plugin-provenance.js` has no `SYSTEM_BOOT_ENTRY` and no conditional branch; `CODEX_CONTINUATION_OBSERVATIONS` is unchanged (nine observations including `predecessor_excluded`); `sync-plugin-runtime.js` entry and `compile-mcp-worker-runtime.mjs` block removed; package contents list and safety test restored to 450221f5 form; qualification test asserts `predecessor_excluded` |
| T-005 | `companion-continuation.ts` and `CompanionContinuationAction.tsx` restored to 450221f5; three legacy UI tests removed; browser SCN-013 and SCN-015 removed, SCN-009 waits for the unavailable state and the restored action after a 10-minute clock offset; fixture boot id removed |
| T-006 | Boot paragraphs removed from `scripts/native-probes/README.md`, the missing-end-report paragraph kept as its own paragraph; probe calls `admission.claim(scope, continuation_attempt_id, eligible)` |

Source diff: 26 files, 89 insertions, 691 deletions (excluding run documents and compatibility records).

## Verification

| Scenario | Command | Result |
|---|---|---|
| SCN-V01, SCN-V04, SCN-V06 | `node --test packages/core/test/codex-continuation-admission-test.js` | exit 0, 8 of 8 tests pass |
| SCN-V02, SCN-V07, SCN-V10 | `npm --prefix packages/mcp-server run test:continuation` | exit 0 |
| SCN-V03 | `git grep` for boot reader, module, marker, claim field, legacy states and checkpoint symbols outside run documents and compatibility records | only `plugin-runtime.js:12` (tolerance constant) and `plugin-mcp-runtime-test.js:223` (its test) |
| SCN-V05 | `npx playwright test test/browser/sdk-trace.spec.mjs` | not executable locally: every case of the spec, including unrelated MCP cases, fails before test logic with `UNRESOLVED_ENTRY` for `sdk-trace-host.ts` (Windows absolute entry path in the fixture build); verified in CI per TP |
| SCN-V08, SCN-V13 | `npm --prefix packages/cli run test:plugin-mcp-runtime` | exit 0 |
| SCN-V09 | `node plugins/agdf/scripts/check-runtime-integrity.mjs`; `npm --prefix packages/cli run test:package-contents`; `npm --prefix packages/mcp-server run test:safety` | exit 0 each |
| SCN-V11 | `npx vitest run test/companion-continuation.test.tsx`; `npm --prefix packages/control-ui run typecheck` | exit 0 each; legacy state search empty |
| SCN-V12, SCN-V14 | `git diff` of the probe README and probe | boot paragraphs removed, activity paragraph kept; one-line signature change |
| SCN-V15 | `npm run build:prepare`; `node scripts/payload-budget.js`; `npm --prefix packages/cli run test:companion-run-view`; `npm run compatibility:record`; `npm run compatibility:check` | exit 0 each; compatibility check evaluated 56, failed 0 |
| SCN-V16 | CI on #84, #85, #86 | pending (T-008) |

## Remaining

- SCN-V05 and SCN-V16 depend on CI after the push to #84 and the merge-up into #85 and #86.
- Native Codex continuation qualification re-record remains a follow-up (out of scope).
