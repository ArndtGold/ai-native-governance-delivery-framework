# TP: Replace the Codex continuation boot boundary with a version rule

Status: draft
Gate: TP
Gate approval: open
Based on: SD
Date: 2026-11-28
Owner: Arndt Gold
Traceability contract: criteria-chain-v1
Planning Decisions contract: tp-decisions-v1

## 1. Task List

| task_id | Task | Owner | Dependencies |
|---|---|---|---|
| T-001 | Handoff store: drop the schema-1 shortcut in `readRecord` and the `read.legacy` branch in `current()`; remove `predecessorsClear`, `legacyRuntime`, `startBoundary` and the `runtimeRoot`/`bootId` options in `packages/core/lib/companion/codex-continuation.js`; update `packages/core/test/codex-continuation-admission-test.js` (replace the three predecessor tests with a retained schema-1 claim test; SCN-004 test: young schema-1 and schema-3 records block, aged ones are removed) | Claude (agent) | none |
| T-002 | Boot plumbing: delete `packages/core/lib/companion/executable-boot-boundary.js`, `packages/core/test/executable-boot-boundary-test.js` and `packages/cli/lib/mcp-lifecycle/system-boot.js`; remove the `runtimeRoot`/`bootId` pass-through, the `readSystemBootId` import, the unused `resolve` import and `CODEX_SHARED_ADMISSION_PROTOCOL` in `packages/cli/lib/mcp-dispatch-runtime.js`; remove `continuationRuntimeRoot`/`continuationBootId` in `packages/core/lib/control-inspect/cockpit-session.js`; remove the boundary test from `test:companion-run-view` in `packages/cli/package.json`; replace the predecessor test in `packages/mcp-server/test/companion-continuation.test.js` with a retained schema-1 claim that blocks neither Companion nor ordinary continuation | Claude (agent) | T-001 |
| T-003 | Launcher and installer: restore main's schema-1 claim body and drop the `readSystemBootId`/protocol code in `packages/cli/lib/mcp-lifecycle/package.js`; drop the checkpoint call and Core import in `plugin-runtime.js`, add the module-local `EXECUTABLE_BOOT_BOUNDARY_NAME`, keep inspection and retirement tolerance; drop the checkpoint block in `packages/cli/scripts/install-local-plugin.js`; update `plugin-mcp-runtime-test.js` (leftover file written directly) and `mcp-runtime-retention-test.js` (schema-1 claim assertions) | Claude (agent) | T-002 |
| T-004 | Runtime inventory and qualification: remove `SYSTEM_BOOT_ENTRY`, its list entry and the conditional branch in `packages/core/lib/runtime/plugin-provenance.js` and keep `CODEX_CONTINUATION_OBSERVATIONS` unchanged; remove the system-boot entry in `scripts/sync-plugin-runtime.js` and the `bootObserver` block in `scripts/compile-mcp-worker-runtime.mjs`; update `packages/cli/scripts/package-contents-test.js` (companion file list) and `packages/mcp-server/test/safety.test.js` (boundary write owner and boot child-process exception removed) | Claude (agent) | T-002 |
| T-005 | Companion UI: five service states in `packages/control-ui/src/mcp/companion-continuation.ts`; no `legacy`/`legacy_restart` handling or texts in `CompanionContinuationAction.tsx`; remove the three legacy tests in `packages/control-ui/test/companion-continuation.test.tsx`; in `test/browser/companion-continuation-cases.mjs` remove SCN-015 and SCN-013 and adapt SCN-009 (schema-1 record blocks until the Cockpit clock offset passes 10 minutes, then the action returns); remove the boot id from `test/browser/companion-continuation-fixture.mjs` | Claude (agent) | T-001 |
| T-006 | Documentation and probe: remove the boot paragraphs of the section "Alte Codex-Laufzeiten beim lokalen Versionswechsel" in `scripts/native-probes/README.md`, keep its paragraph about a missing end report under the preceding lifecycle section; change `scripts/native-probes/codex-continuation-transport.mjs` to `admission.claim(scope, continuation_attempt_id, eligible)` | Claude (agent) | none |
| T-007 | Propagation and local verification: `npm run build:prepare`, runtime integrity, payload budget, the touched suites, repository search, `npm run compatibility:record` and `npm run compatibility:check`; record CD+Tests evidence | Claude (agent) | T-001, T-002, T-003, T-004, T-005, T-006 |
| T-008 | Commit on `agdf/pr84-continuation-locks`; after the owner confirms, push to #84 and merge up into #85 and #86 (merge commits, compatibility conflicts resolved by `--theirs` plus re-record); observe CI on all three PRs | Claude (agent), push confirmation by Arndt Gold | T-007 |

## 2. Verification Traceability

| criterion_id | design_decision_id | task_id | scenario_id | expected_result | evidence |
|---|---|---|---|---|---|
| AC-001 | SDD-002 | T-001 | SCN-V01 | With a schema-1 claim of a `0.32.0` generation in the data root, `inspect` returns `ready`, `reserve` returns `reserved: true` and `publish` returns `send: true` | Core admission test output |
| AC-001 | SDD-002 | T-002 | SCN-V02 | Through the MCP cockpit runtime the same claim leaves `status` at `ready` and `reserve` reserved, and the ordinary dispatch stays nonterminal | mcp-server continuation test output |
| AC-002 | SDD-003 | T-002 | SCN-V03 | No source, inventory or generated runtime file contains `system-boot`, `readSystemBootId`, `kern.bootsessionuuid` or `random/boot_id` | Repository search output after `build:prepare` |
| AC-003 | SDD-001 | T-001 | SCN-V04 | A young schema-1 record returns `unavailable` for `inspect` and `reserve` and stays byte-identical; after its file time passes the pending bound, `inspect` returns `ready` and the file is gone | Core admission test output |
| AC-003 | SDD-001 | T-005 | SCN-V05 | In the browser case SCN-009, the rewritten schema-1 record keeps "Run fortsetzen" hidden; after the Cockpit clock offset passes 10 minutes the action returns, with no extra permit, message or grant | Playwright case result (local or CI) |
| AC-004 | SDD-001 | T-001 | SCN-V06 | A young schema-3 record behaves like SCN-V04: blocked and untouched while young, removed and `ready` once aged | Core admission test output |
| AC-005 | none — ordinary continuation code is not changed by this slice | T-002 | SCN-V07 | Ordinary `continue_delivery` stays admitted with a retained claim present and with any handoff record state; the existing ordinary-continuation test passes unchanged | mcp-server continuation test output |
| AC-006 | SDD-004 | T-003 | SCN-V08 | A data root with a directly written `mcp/executable-boot-boundary.json` inspects as `owned`, and retirement removes the data root completely | Plugin MCP runtime test output |
| AC-007 | SDD-005 | T-004 | SCN-V09 | Runtime inventory has no system-boot entry; runtime integrity, package contents and the safety test pass with the boundary owner and boot exception removed | Integrity, package-contents and safety test output |
| AC-007 | SDD-006 | T-004 | SCN-V10 | `CODEX_CONTINUATION_OBSERVATIONS` keeps its nine observations, including `predecessor_excluded` | mcp-server qualification test assertion and provenance diff review |
| AC-007 | SDD-007 | T-005 | SCN-V11 | The UI unit tests pass with five states, `tsc --noEmit` passes, and no source contains `legacy_restart`, `legacy_runtime` or `boot_restart_required` | Vitest, typecheck and search output |
| AC-007 | SDD-008 | T-006 | SCN-V12 | The probe README contains no `executable-boot-boundary`, `codex-shared-v1` or `kern.bootsessionuuid`, and the missing-end-report paragraph is still present | README diff and search output |
| AC-008 | none — restores the existing main format without a new design choice | T-003 | SCN-V13 | A claim written by `acquireMcpExecutableClaim` has `schema_version: 1` and neither `boot_id` nor `admission_protocol` | Retention test output |
| AC-009 | none — signature correction of a test probe | T-006 | SCN-V14 | The probe calls `admission.claim(scope, continuation_attempt_id, eligible)` | Source diff review |
| AC-010 | none — follows the existing change chain | T-007 | SCN-V15 | All touched suites, build, integrity, payload budget, `compatibility:record` and `compatibility:check` pass locally | CD+Tests evidence log |
| AC-010 | none — follows the existing change chain | T-008 | SCN-V16 | CI is green on #84 and, after each merge-up, on #85 and #86 | GitHub check status of the three PRs |

## 3. Test Plan

Reuse: the existing admission fixture (controlled clock, `touch`, `records`), the MCP companion fixture (`companion`, `display`, `dispatch`), the plugin runtime test's offline npm data roots, the retention test's runtime and the browser lab with its clock offset (`lab.advance`). No new suite. Removed tests are only those that pin the boundary. Checking is sufficient when every scenario below passes locally, except SCN-V05 and SCN-V16, which may rely on CI, and the repository search shows only the data root tolerance and its test.

| criterion_id | scenario_id | test_route | environment | prerequisites_permissions | owner | expected_evidence | unavailable_action |
|---|---|---|---|---|---|---|---|
| AC-001 | SCN-V01 | `node --test packages/core/test/codex-continuation-admission-test.js` | Windows 11, local Node in the worktree | none | Claude (agent) | All tests pass, including the retained-claim test | Fix and rerun; no OR without it |
| AC-001 | SCN-V02 | `npm --prefix packages/mcp-server run test:continuation` | Windows 11, local Node | built workspace (`build:prepare`) | Claude (agent) | Companion continuation tests pass | Rebuild and rerun; otherwise revise T-002 |
| AC-002 | SCN-V03 | `git grep -n -e system-boot -e readSystemBootId -e kern.bootsessionuuid -e random/boot_id` over source, `plugins/` and `dist/` | Windows 11, Git Bash | after `build:prepare` | Claude (agent) | No match | Remove remaining reference and rebuild |
| AC-003 | SCN-V04 | same command as SCN-V01 | Windows 11, local Node | none | Claude (agent) | SCN-004 test passes with schema-1 blocking and aging | Fix T-001 |
| AC-003 | SCN-V05 | `npm --prefix packages/control-ui run test:browser` (companion continuation cases) | Windows 11 with Playwright browsers, else CI "Cockpit UI" jobs | Playwright browsers installed | Claude (agent) | SCN-009 passes; SCN-013/SCN-015 no longer exist | Rely on CI result of #84; a CI failure blocks OR |
| AC-004 | SCN-V06 | same command as SCN-V01 | Windows 11, local Node | none | Claude (agent) | Schema-3 assertions pass | Fix T-001 |
| AC-005 | SCN-V07 | same command as SCN-V02 | Windows 11, local Node | built workspace | Claude (agent) | Ordinary-continuation tests pass unchanged | Investigate; ordinary path must not change |
| AC-006 | SCN-V08 | `npm --prefix packages/cli run test:plugin-mcp-runtime` | Windows 11, local Node, offline npm fixture | none | Claude (agent) | Leftover-file assertions pass | Fix T-003 |
| AC-007 | SCN-V09 | `node plugins/agdf/scripts/check-runtime-integrity.mjs`, `npm --prefix packages/cli run test:package-contents`, `npm --prefix packages/mcp-server run test:safety` | Windows 11, local Node | after `build:prepare` | Claude (agent) | All three pass | Fix inventory or tests and rebuild |
| AC-007 | SCN-V10 | same command as SCN-V02 (qualification test asserts `predecessor_excluded`) and `git diff 450221f5 -- packages/core/lib/runtime/plugin-provenance.js` | Windows 11, local Node and Git Bash | none | Claude (agent) | Assertion passes; observation list unchanged | Fix T-004 |
| AC-007 | SCN-V11 | `npx --prefix packages/control-ui vitest run test/companion-continuation.test.tsx` and `npm --prefix packages/control-ui run typecheck`; `git grep -n -e legacy_restart -e legacy_runtime -e boot_restart_required` | Windows 11, local Node | none | Claude (agent) | Tests and typecheck pass; no match outside run documents | Fix T-005 |
| AC-007 | SCN-V12 | `git diff scripts/native-probes/README.md` and `git grep -n -e executable-boot-boundary -e codex-shared-v1 -e kern.bootsessionuuid -- scripts/native-probes` | Windows 11, Git Bash | none | Claude (agent) | No boot paragraphs; activity paragraph kept | Fix T-006 |
| AC-008 | SCN-V13 | same command as SCN-V08 (includes `mcp-runtime-retention-test.js`) | Windows 11, local Node | none | Claude (agent) | Schema-1 claim assertions pass | Fix T-003 |
| AC-009 | SCN-V14 | `git diff scripts/native-probes/codex-continuation-transport.mjs` | Windows 11, Git Bash | none | Claude (agent) | One-line signature change | Fix T-006; a native run is out of scope |
| AC-010 | SCN-V15 | `npm run build:prepare`, `node scripts/payload-budget.js`, `npm --prefix packages/cli run test:companion-run-view`, the commands above, `npm run compatibility:record`, `npm run compatibility:check` | Windows 11, local Node | clean worktree except this change | Claude (agent) | All exit 0; compatibility check green | Fix and rerun before commit |
| AC-010 | SCN-V16 | `gh pr checks` for #84, #85, #86 after push and merge-up | GitHub Actions (Linux, Windows, macOS runners) | owner confirmation to push; gh authenticated | Claude (agent) | All required checks green | Analyse failures; fix on #84 and merge up again; OR waits |

## Planning Decisions

| Decision | Source | Status | Resolution | Owner |
|---|---|---|---|---|
| Exact test edits and the removed boundary test entry in the CLI test script | SD: Exact test edits and the removed boundary test entry in the CLI test script | resolved | Test edits per file as listed in T-001 to T-005; `../core/test/executable-boot-boundary-test.js` is removed from `test:companion-run-view` together with the deleted file | Arndt Gold |
| Scenario IDs of this plan | TP | resolved | `SCN-V01` to `SCN-V16` to keep them apart from the existing test names SCN-004, SCN-009, SCN-013 and SCN-015 of run-fc64e714 | Arndt Gold |
| Push and merge-up timing | TP | resolved | Commit locally after T-007; push to #84 and merge up into #85/#86 only after explicit owner confirmation; OR after green CI on all three | Arndt Gold |

## 4. Brownfield Scope

- `packages/core/lib/companion/codex-continuation.js` and its admission test.
- `packages/cli/lib/mcp-dispatch-runtime.js`, `packages/core/lib/control-inspect/cockpit-session.js`.
- `packages/cli/lib/mcp-lifecycle/package.js`, `plugin-runtime.js`, `system-boot.js`; `packages/cli/scripts/install-local-plugin.js`.
- `packages/core/lib/runtime/plugin-provenance.js`, `scripts/sync-plugin-runtime.js`, `scripts/compile-mcp-worker-runtime.mjs`.
- `packages/control-ui/src/mcp/companion-continuation.ts`, `CompanionContinuationAction.tsx` and their tests and browser cases.
- `scripts/native-probes/README.md`, `scripts/native-probes/codex-continuation-transport.mjs`.
- Reference states: `git diff 450221f5..HEAD` (boot hunks to revert) and `git show 6e166cab` (main claim body).

## 5. Out Of Scope

- Native Codex continuation qualification re-record and native probe run.
- Cleanup of locally retained development generations.
- Any change to handoff phases, bounds, activity lease, ordinary continuation or claim retention.
- Combining #85 and #86 or merging any PR.

## 6. Risks And Blockers

- Block: a failing touched suite, integrity, package contents or compatibility check before the commit.
- Block: red CI on #84, #85 or #86 before OR.
- Revise: any remaining boot reference outside the data root tolerance and its test.
- Warn: SCN-V05 verified only in CI if Playwright is unavailable locally.
- Warn: merge-up conflicts in payload baseline and compatibility records; resolved by re-recording, never by hand edits.

## 7. Next Step

Review this task and test plan and approve only with:

`Approval: TP`

## AGDF Approval Summary (de; source=en)

- Aufgaben: T-001 Übergabe-Speicher (Versionsregel, Boot-Prüfung raus) mit Core-Test; T-002 Boot-Code und Weitergabe löschen, MCP-Test anpassen; T-003 Claim-Format von main, Checkpoint-Aufrufe raus, Toleranz der Datenwurzel mit lokaler Konstante, Starter-Tests; T-004 Laufzeit-Inventar (Beobachtungsliste mit `predecessor_excluded` bleibt unverändert), Paketinhalt- und Sicherheitstest; T-005 Oberfläche mit fünf Zuständen, UI- und Browser-Tests (SCN-013/SCN-015 raus, SCN-009 angepasst); T-006 Probe-README und Probe-Aufruf; T-007 Build, Integrität, Payload, Tests, Suche, Kompatibilität; T-008 Commit, nach deiner Bestätigung Push nach #84 und Nachziehen nach #85/#86, CI.
- Nachweise: 16 Szenarien SCN-V01 bis SCN-V16 decken AC-001 bis AC-010 und SDD-001 bis SDD-008 ab, überwiegend mit lokalen Node-, Vitest- und Suchbefehlen; SCN-V05 (Browser) notfalls und SCN-V16 (CI auf allen drei PRs) immer über GitHub.
- Entscheidungen: Die Teständerungen sind je Datei festgelegt; der Grenzen-Test fliegt aus `test:companion-run-view`; Szenario-IDs mit V-Präfix; Push und Nachziehen erst nach deiner ausdrücklichen Bestätigung, OR erst nach grüner CI.
- Risiken: Rote Tests oder rote CI blockieren; verbliebene Boot-Bezüge führen zu Nacharbeit; Konflikte beim Nachziehen werden durch Neuaufzeichnung gelöst.
