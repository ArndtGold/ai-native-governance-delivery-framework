# TP Review: Replace the Codex continuation boot boundary with a version rule

Gate: TP Review
Type: TP Review
Status: `done`

## Run

- run_id: run-cce016cb-b5f1-41d5-a13d-2704a8c01bf7
- approved_tp: sha256:b8bb8ee7650d6d1125d319313edf8eb61aa0b8a7e191b1201d3c34bab4a530a0
- approved_prd: sha256:71c20478e5362033d96c26f6965cdce59dd34cec1b1e8bd4240f20de9b90e3fc
- approved_sd: sha256:dfa54ea78f8fb0c847f591eb3ee93a9d14a8a3c5a9a2ed567a79a134386ae655
- reviewer: Claude (agent)
- reviewed_at: 2026-11-29
- evidence_state: commit 08970e9b on #84 and merge commits 8a1ea8c4 on #85 and 5a739793 on #86; local suites from CD_TESTS.md; CI of the three PRs at these heads

## Task Coverage

| task_id | Status | Evidence |
|---|---|---|
| T-001 | fulfilled | `codex-continuation.js` without schema-1 shortcut, `read.legacy` branch, `predecessorsClear`, `legacyRuntime`, `startBoundary` and the `runtimeRoot`/`bootId` options; admission test with the retained schema-1 claim test and the SCN-004 loop over young and aged schema-1 and schema-3 records (8 of 8 pass) |
| T-002 | fulfilled | boundary module, its test and `system-boot.js` deleted; pass-through, `readSystemBootId`, `resolve` and `CODEX_SHARED_ADMISSION_PROTOCOL` removed from `mcp-dispatch-runtime.js`; `cockpit-session.js` without the two options; `test:companion-run-view` without the boundary test; mcp-server retained-claim test passes |
| T-003 | fulfilled | `package.js` and `install-local-plugin.js` byte-identical to 6e166cab; `plugin-runtime.js` with module-local `EXECUTABLE_BOOT_BOUNDARY_NAME`, no checkpoint call, tolerance kept; plugin runtime and retention tests pass |
| T-004 | fulfilled | `plugin-provenance.js` without `SYSTEM_BOOT_ENTRY` and conditional branch, observation list unchanged; `sync-plugin-runtime.js` entry and `compile-mcp-worker-runtime.mjs` block removed; package contents and safety tests pass; runtime integrity passes |
| T-005 | fulfilled | `companion-continuation.ts` and `CompanionContinuationAction.tsx` byte-identical to 450221f5; three legacy UI tests removed; browser SCN-013/SCN-015 removed, SCN-009 adapted; fixture without boot id |
| T-006 | fulfilled | probe README without boot paragraphs, missing-end-report paragraph kept; probe calls `admission.claim(scope, continuation_attempt_id, eligible)` |
| T-007 | fulfilled | CD_TESTS.md: build, payload budget, integrity, touched suites, search, `compatibility:record` and `compatibility:check` (56 evaluated, 0 failed) exit 0; the CD_TESTS.md statement that CI provides the browser cases is corrected by the Evidence Route Note, and SCN-V05 carries the local browser evidence |
| T-008 | fulfilled | commit 08970e9b pushed to #84 after the owner's "Weiter, dann commit und push"; merge commits 8a1ea8c4 (#85) and 5a739793 (#86) with compatibility conflicts resolved by `--theirs` plus re-record; CI at these heads: 194 of 194 checks success on each of the three PRs, merge state clean |

## Scenario Coverage

| scenario_id | criterion_id | design_decision_id | Status | Evidence |
|---|---|---|---|---|
| SCN-V01 | AC-001 | SDD-002 | fulfilled | admission test "a retained executable claim of an older version never blocks a Companion start" passes (`ready`, `reserved: true`, `send: true`) |
| SCN-V02 | AC-001 | SDD-002 | fulfilled | mcp-server test "a retained executable claim of an older version blocks neither a Companion start nor an ordinary continuation" passes |
| SCN-V03 | AC-002 | SDD-003 | fulfilled | repository search after `build:prepare` finds no `system-boot`, `readSystemBootId`, `kern.bootsessionuuid` or `random/boot_id`; same result on the merged trees of #85 and #86 |
| SCN-V04 | AC-003 | SDD-001 | fulfilled | SCN-004 admission test: young schema-1 record `unavailable` and byte-identical, aged record removed and `ready` |
| SCN-V05 | AC-003 | SDD-001 | fulfilled | `npx playwright test test/browser/sdk-trace.spec.mjs --grep "SCN-0"` on Windows 11 at 08970e9b after `build:mcp`: 25 of 25 Companion continuation cases pass, including "SCN-009 an interrupt-only record of the PR #84 build blocks the action only until it ages out"; SCN-013 and SCN-015 no longer exist. Run with a temporary, uncommitted harness correction (see Evidence Route Note) |
| SCN-V06 | AC-004 | SDD-001 | fulfilled | same SCN-004 test for schema 3 |
| SCN-V07 | AC-005 | none | fulfilled | existing ordinary-continuation test and the retained-claim test (ordinary dispatch nonterminal) pass |
| SCN-V08 | AC-006 | SDD-004 | fulfilled | plugin runtime test with a directly written `mcp/executable-boot-boundary.json`: `owned`, clean retirement |
| SCN-V09 | AC-007 | SDD-005 | fulfilled | runtime integrity, package contents and safety tests pass |
| SCN-V10 | AC-007 | SDD-006 | fulfilled | qualification test asserts `predecessor_excluded`; `CODEX_CONTINUATION_OBSERVATIONS` unchanged in the diff |
| SCN-V11 | AC-007 | SDD-007 | fulfilled | Vitest continuation tests and typecheck pass; no `legacy_restart`, `legacy_runtime` or `boot_restart_required` outside run documents |
| SCN-V12 | AC-007 | SDD-008 | fulfilled | README diff and search: no boot paragraphs, activity paragraph kept |
| SCN-V13 | AC-008 | none | fulfilled | retention test asserts schema 1 and the claim keys without `boot_id` and `admission_protocol` |
| SCN-V14 | AC-009 | none | fulfilled | one-line probe signature change in the diff |
| SCN-V15 | AC-010 | none | fulfilled | CD_TESTS.md local verification table |
| SCN-V16 | AC-010 | none | fulfilled | `gh pr checks` on 2026-11-29: #84 at 08970e9b, #85 at 8a1ea8c4 and #86 at 5a739793 each 194 of 194 checks success, all three mergeable with merge state clean |

## UX Intent Fidelity

| prd_criterion | working_mode_state | task_id | visible_evidence | fidelity_status | gap_type |
|---|---|---|---|---|---|
| AC-001 | Companion with a retained claim of an older AGDF version | T-005 | Vitest renders "Run fortsetzen" for `ready`; Cockpit returns `ready` with a retained schema-1 claim (SCN-V01, SCN-V02) | fulfilled | none |
| AC-003 | Companion with a young schema-1 handoff record | T-005 | Playwright SCN-009 in a real browser: after the record is rewritten, "Die Fortsetzung ist gerade nicht verfügbar." renders and no start is sent; after the Cockpit clock offset passes 10 minutes, "Run fortsetzen" is visible again | fulfilled | none |
| AC-007 | Companion on any host after a version change | T-005 | no restart or "older connection" text can render: the two states are removed from the type, the reply mapping and the component; Vitest cases for the five states pass | fulfilled | none |

## Evidence Route Note

The TP named CI as the fallback route for SCN-V05. The CI plan (`scripts/verify-ci.mjs`, stage `ui-tests`) runs only `npm test` of the control UI (service tests and Vitest), not the Playwright cases, so CI cannot provide SCN-V05. The TP's first route (Windows 11 with Playwright browsers) was used instead. Locally every case of the spec first failed before test logic because the fixture passes `new URL(..., import.meta.url).pathname` (`/C:/...`) as the Vite entry. For this run only, line 38 of `companion-continuation-fixture.mjs` used `fileURLToPath` for the same URL; no test logic, assertion or case changed, and the file was reset afterwards (`git diff` empty). Fixing the harness path and placing the browser cases in CI are follow-ups outside this TP.

## Normalized Findings

| finding_id | gap_type | routing_target | gap_status | evidence | required_next_step |
|---|---|---|---|---|---|

No normalized finding: every task and scenario of the approved TP is fulfilled with the evidence above. The native Codex continuation qualification re-record is out of the TP scope (TP section 5) and is not a plan gap.

## Decision

- decision: pass
