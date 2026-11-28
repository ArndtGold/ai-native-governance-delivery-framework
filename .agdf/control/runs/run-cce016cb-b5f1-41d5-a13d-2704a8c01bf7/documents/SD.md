# SD: Replace the Codex continuation boot boundary with a version rule

Status: draft
Gate: SD
Gate approval: open
Based on: PRD
Date: 2026-11-28
Owner: Arndt Gold
Traceability contract: criteria-chain-v1
Design Decisions contract: sd-decisions-v1

## 1. Solution Overview

The slice restores the lean handoff design of run-fc64e714 (commit 450221f5) for everything the boot boundary of dc68ef35 touched, and changes one rule in the handoff store. The diff `450221f5..HEAD` separates cleanly into boot-boundary parts, which are removed, and other hardening, which stays: the qualified-continuation default from owned runtime identity, the display acknowledgement that lets `status` retry, the activity changes, the publication wait, the native MCP startup declaration and the reordered Companion card lines.

1. Handoff store (`packages/core/lib/companion/codex-continuation.js`): `readRecord` no longer has a schema-1 shortcut. Any content that is not a valid schema-2 record of this file, including schema 1 and schema 3, is `foreign` with its file time. The existing `current()` rule then blocks Companion operations for the Run until the file is older than `HANDOFF_BOUNDS.pending` (10 minutes) and removes it on the next access. The boundary (`predecessorsClear`, `legacyRuntime`, `startBoundary`) and the `runtimeRoot`/`bootId` options are removed; `inspect`, `reserve` and `publish` return to their 450221f5 form.
2. Boot id plumbing: `executable-boot-boundary.js`, its test and `packages/cli/lib/mcp-lifecycle/system-boot.js` are deleted. `mcp-dispatch-runtime.js` and `cockpit-session.js` stop passing `runtimeRoot`/`bootId`; the export `CODEX_SHARED_ADMISSION_PROTOCOL` is removed.
3. Launcher and installer: `package.js` writes the schema-1 claim body of main again; `plugin-runtime.js` and `install-local-plugin.js` drop the checkpoint calls. `plugin-runtime.js` keeps the data root tolerance with a module-local constant for the checkpoint file name.
4. Runtime inventory: `plugin-provenance.js` drops `SYSTEM_BOOT_ENTRY` and its conditional `dispatcherEntries` branch and keeps `CODEX_CONTINUATION_OBSERVATIONS` unchanged; `sync-plugin-runtime.js` and `compile-mcp-worker-runtime.mjs` drop their system-boot entries.
5. Companion UI: `companion-continuation.ts` returns to the five service states; `CompanionContinuationAction.tsx` drops the `legacy`/`legacy_restart` handling and texts.
6. Documentation and probe: the boot paragraphs leave `scripts/native-probes/README.md`; the probe calls `admission.claim(scope, continuation_attempt_id, eligible)`.
7. Tests, generated runtime copies (`npm run build:prepare`), the Copilot payload baseline and the compatibility record follow; the result is merged up into #85 and #86.

## 2. Ownership And Source Of Truth

- Handoff store and its record format: `packages/core/lib/companion/codex-continuation.js` (owner of Companion admission; SD of run-fc64e714 as amended by this SD).
- Executable claims and retention: `packages/cli/lib/mcp-lifecycle/package.js` (claim writer); retention reads only claim presence (`mcpRuntimeRetirementState`).
- Data root inspection and retirement: `packages/cli/lib/mcp-lifecycle/plugin-runtime.js`.
- Dispatcher runtime inventory and native qualification observations: `packages/core/lib/runtime/plugin-provenance.js`, mirrored by `scripts/sync-plugin-runtime.js` and `scripts/compile-mcp-worker-runtime.mjs`.
- Companion continuation projection: `packages/control-ui/src/mcp/companion-continuation.ts` and `CompanionContinuationAction.tsx`.
- Generated runtime copies under `dist/` and `plugins/` are derived by `npm run build:prepare`; never hand-edited.
- Reference for the restored forms: commit 450221f5 (lean handoff) and 6e166cab (main) for the claim body.

## 3. Architecture Decisions

- SDD-001: `readRecord` treats every parsed value that fails `validateRecord`, including `schema_version` 1 and any value other than 2, as `foreign` with its mtime, and `current()` loses its `read.legacy` branch; rationale: the store already has exactly this rule for unknown content, so the version rule needs no new mechanism, and a newer or older format is never overwritten while it may still be live; consequence: a freshly written schema-1 record of a running development state blocks Companion starts for its Run for up to 10 minutes, while leftover schema-1 files older than the bound are removed on first access as before, so the original intent of SCN-004/SCN-009 (old records never block permanently) is kept with a bounded wait instead of an immediate removal.
- SDD-002: Remove `predecessorsClear`, `legacyRuntime` and `startBoundary` and restore `createCodexContinuationAdmission(dataRoot, { now })` with `inspect` returning `status(seen.record)` and no boundary checks in `reserve` and `publish`; rationale: Companion start eligibility is decided by the handoff record and the Run eligibility check only, and no released version can run a concurrent Companion with another handoff rule; consequence: the store no longer walks `mcp/generations`, removing the duplicated walk and its bounds; the store keeps a single write helper.
- SDD-003: Delete `executable-boot-boundary.js`, `executable-boot-boundary-test.js` and `system-boot.js`, remove the `runtimeRoot`/`bootId` pass-through in `mcp-dispatch-runtime.js` and `cockpit-session.js` (including the then unused `resolve` import) and remove the `CODEX_SHARED_ADMISSION_PROTOCOL` export; rationale: these exist only for the boundary and the boot reader is the only process-capability exception besides Git observation and generation; consequence: the dispatcher image no longer contains a child-process module for boot ids; the non-boot changes of dc68ef35 in the same files stay untouched.
- SDD-004: `acquireMcpExecutableClaim` writes exactly the schema-1 body of main (`schema_version, owner, token, owner_epoch, generation, root, server_digest, dispatcher_digest, sdk_digest`); `launchPluginMcpServer` and `installLocalPlugin` drop the checkpoint calls; `plugin-runtime.js` defines `const EXECUTABLE_BOOT_BOUNDARY_NAME = 'executable-boot-boundary.json'` locally and keeps accepting the file in `inspectPluginMcpDataRoot` and removing it after the generations in `retirePluginMcpDataRoot`; rationale: retention reads claim presence only, so the main format is sufficient, and machines that ran a development state must stay uninstallable; consequence: leftover schema-2 claims stay valid for retention, and the tolerance is the only remaining mention of the checkpoint file.
- SDD-005: Remove `SYSTEM_BOOT_ENTRY`, its entry in `MCP_DISPATCHER_RUNTIME_ENTRIES` and the conditional `system-boot.js` branch of `dispatcherEntries` in `plugin-provenance.js`, the entry in `CLAUDE_MCP_RUNTIME_ENTRIES` of `sync-plugin-runtime.js` and the `bootObserver` block in `compile-mcp-worker-runtime.mjs`; rationale: the conditional branch exists to keep older images verifiable, and no released image contains `system-boot.js` (Brownfield Review release evidence); consequence: locally installed development generations built from dc68ef35 states no longer verify and stay retained instead of being retired, which is fail-closed and limited to the owner's development machines.
- SDD-006: Keep `CODEX_CONTINUATION_OBSERVATIONS` unchanged with its nine observations, including `predecessor_excluded`; rationale: the observation was introduced by 55ed4929 and proves that a new plugin generation respects a predecessor's live handoff record, which is the coexistence rule the version rule keeps (owner decision, source revision aa3e1318); consequence: the native Codex continuation qualification still has to be re-recorded because the runtime digest changes, but its observation contract stays stable.
- SDD-007: `ContinuationState` returns to `'ready' | 'pending' | 'running' | 'unavailable' | 'stale'`, `call()` returns the validated reply unchanged, and `CompanionContinuationAction` keeps a previous `pending` or `running` state on a failed read but has no `legacy`/`legacy_restart` handling or texts; rationale: the service can no longer report `legacy_runtime` or `boot_restart_required`; consequence: an unknown handoff record shows the existing unavailable path, and the remaining states and texts are unchanged.
- SDD-008: Remove the boot-specific paragraphs of the section "Alte Codex-Laufzeiten beim lokalen Versionswechsel" in `scripts/native-probes/README.md`, keep its last paragraph about a missing end report (activity behavior) under the preceding lifecycle section, and change the probe to `admission.claim(scope, continuation_attempt_id, eligible)`; rationale: documentation must match the shipped behavior and the store expects the attempt id string; consequence: the probe works again for a later native qualification; it is not run in CI.

## 4. Integration Points

- MCP dispatcher (`createMcpDispatchRuntime`, `createMcpCockpitRuntime`) constructs the admission for the Codex surface; ordinary `continue_delivery` passes through `admitCodexContinuation`, which only acts on a supplied `continuation_attempt_id`.
- Cockpit session tool `agdf_cockpit_continue` (status, reserve, publish, cancel) and the Companion App bridge.
- Plugin launcher (Codex and Claude surfaces share `plugin-runtime.js`) and the local installer.
- Runtime integrity, package contents, payload baseline and compatibility record consume the dispatcher runtime inventory.
- No external API, public CLI command or released file format changes.

## 5. Constraints And Compatibility

- Handoff records stay `schema_version: 2` at `codex-continuation/` with unchanged phases and bounds; ordinary `continue_delivery` stays ungated.
- Launcher bootstrap must not import Core control-state modules (plugin MCP runtime test); the local constant keeps `plugin-runtime.js` free of the removed Core module.
- Only the boot-related hunks of `450221f5..HEAD` are reverted; the non-boot hunks of dc68ef35 in the same files stay.
- Leftover artefacts of development states stay harmless: schema-2 claims are counted by retention like any claim; `executable-boot-boundary.json` stays owned and is retired with the data root.
- Contract change chain: `npm run build:prepare`, exact Copilot payload baseline, `compatibility:record` and `compatibility:check` together; merge-up to #85/#86 by merge commits, compat conflicts resolved by re-recording.

## 6. Test And Evidence Strategy

Risk is concentrated in three places: the store rule (behavior change for schema 1), missed references in inventories and generated copies, and the launcher tolerance. Reuse the existing suites and fixtures; replace boundary tests with tests for the new behavior rather than adding new suites.

- Core (`packages/core/test/codex-continuation-admission-test.js`): replace the three predecessor tests with one test that writes a real schema-1 claim (main body) into the `.agdf-executable-claims` directory of a `0.32.0` generation under `mcp/generations` and shows `inspect` ready, `reserve` reserved and `publish` send (AC-001, AC-002); change SCN-004 so a young schema-1 record and a young schema-3 record each return `unavailable` without being overwritten and, after the file time passes the pending bound, `ready` with the file removed (AC-003, AC-004). Controlled clock and file times as in the existing fixture.
- MCP server (`packages/mcp-server/test/companion-continuation.test.js`): replace the predecessor test with a retained schema-1 claim that neither blocks `status`/`reserve` nor the ordinary dispatch (AC-001, AC-005); keep the existing ordinary-continuation test (AC-005). `safety.test.js`: remove the boundary write owner and the boot child-process exception, so the transitive process-capability check covers the dispatcher again (AC-007). The existing qualification test asserts that `predecessor_excluded` is still listed (AC-007, SDD-006).
- Launcher (`packages/cli/scripts/plugin-mcp-runtime-test.js`): write `mcp/executable-boot-boundary.json` directly as a development-state leftover, then assert `owned` and clean retirement (AC-006). `mcp-runtime-retention-test.js`: assert the written claim has `schema_version: 1` and no `boot_id`/`admission_protocol` (AC-008). `package-contents-test.js`: companion file list without the boundary module. `packages/cli/package.json`: remove the boundary test from `test:companion-run-view`.
- Companion UI (`packages/control-ui/test/companion-continuation.test.tsx`): remove the three legacy tests; existing tests cover the five states (AC-007). Browser cases (`companion-continuation-cases.mjs`, fixture): remove SCN-013 and SCN-015 and the fixture boot id; change SCN-009 so the rewritten schema-1 record shows the unavailable state until the Cockpit clock offset passes 10 minutes and then the restored action (AC-003).
- Repository search for the removed symbols over source, inventories and generated copies after `build:prepare` (AC-002, AC-007); source review of the probe line (AC-009).
- Completion (AC-010): local runs of the touched suites (core node tests, CLI scripts, mcp-server tests, control-ui vitest), `npm run build:prepare`, runtime integrity, package contents, `compatibility:record`/`compatibility:check` before the commit on #84; browser cases locally when the Playwright setup is available, otherwise in CI. CI on #84, then on #85 and #86 after each merge-up, must be green before OR. No nightly or native host run is required; the native qualification re-record is a follow-up.

## 7. Acceptance Traceability

| criterion_id | design_response | source_of_truth | design_decision_ids | compatibility_risk |
|---|---|---|---|---|
| AC-001 | Store decides starts from the handoff record and Run eligibility only; claims are never read | `codex-continuation.js` | SDD-002 | none: claims keep their retention role |
| AC-002 | Boot id reader and pass-through removed; no code path reads a boot id | `mcp-dispatch-runtime.js`, `cockpit-session.js`, deleted `system-boot.js` | SDD-003 | none: unreleased code only |
| AC-003 | Schema 1 handled by the existing foreign rule with the 10-minute bound | `codex-continuation.js` (`readRecord`, `current`) | SDD-001 | bounded wait for fresh development-state records; leftover files removed on first access |
| AC-004 | Schema 3 and other unknown content follow the same foreign rule | `codex-continuation.js` | SDD-001 | none: behavior already existed and is now pinned by test |
| AC-005 | Ordinary dispatch path unchanged; admission acts only on a supplied attempt id | `mcp-dispatch-runtime.js` (`admitCodexContinuation`) | none — ordinary continuation code is not changed by this slice | none |
| AC-006 | Local constant keeps inspection and retirement tolerance for the checkpoint file | `plugin-runtime.js` | SDD-004 | none: development leftovers stay uninstallable |
| AC-007 | UI states, module, reader, marker, claim fields and inventory entries removed; qualification observations unchanged; documentation aligned | `companion-continuation.ts`, `CompanionContinuationAction.tsx`, `plugin-provenance.js`, `sync-plugin-runtime.js`, `compile-mcp-worker-runtime.mjs`, native probe README | SDD-005, SDD-006, SDD-007, SDD-008 | development generations from dc68ef35 states stay retained; native qualification needs re-record |
| AC-008 | Claim writer restored to main's schema-1 body | `package.js` | none — restores the existing main format without a new design choice | none: retention reads presence only |
| AC-009 | Probe passes the attempt id string | `scripts/native-probes/codex-continuation-transport.mjs` | none — signature correction of a test probe | none: probe is not part of CI or the shipped runtime |
| AC-010 | Contract change chain and merge-up executed with the test strategy above | build, payload baseline, compatibility record | none — follows the existing change chain | merge-up conflicts in baselines resolved by re-recording |

## 8. Risks And Open Questions

- A fresh schema-1 record of a running development state blocks Companion starts for up to 10 minutes (accepted residual risk; revision checks keep Run data consistent).
- Locally installed development generations from dc68ef35 states stay retained; manual cleanup is possible and outside this slice.
- Missed references in generated copies would fail runtime integrity or package contents; the repository search after `build:prepare` covers this.
- Browser cases may not run locally on Windows; then CI is the evidence for SCN-009.

## Design Decisions

| Decision | Timing | Status | Resolution | Owner |
|---|---|---|---|---|
| Admission signature after removal | before_sd | resolved | `createCodexContinuationAdmission(dataRoot, { now })` as in 450221f5; callers stop passing `runtimeRoot`/`bootId` (SDD-002, SDD-003) | Arndt Gold |
| Location of the checkpoint file name constant | before_sd | resolved | Module-local constant in `plugin-runtime.js`; tests use the literal file name (SDD-004) | Arndt Gold |
| Keep the conditional inventory branch for development images | before_sd | resolved | Removed; development generations stay retained, which is fail-closed (SDD-005) | Arndt Gold |
| Keep the qualification observation `predecessor_excluded` | before_sd | resolved | Kept unchanged per owner decision and source revision aa3e1318 (SDD-006) | Arndt Gold |
| Exact test edits and the removed boundary test entry in the CLI test script | later_tp | deferred | TP lists the edited and removed tests per file; the design fixes only their intent in section 6 | Arndt Gold |

## 9. Next Step

Review this solution design and approve only with:

`Approval: SD`

## AGDF Approval Summary (de; source=en)

- Überblick: Für alles, was die Boot-Grenze aus dc68ef35 berührt hat, kehrt der Code zur schlanken Fassung 450221f5 zurück; die übrigen Härtungen aus dc68ef35 bleiben. Neu ist nur eine Regel im Übergabe-Speicher.
- SDD-001: Jeder Inhalt, der kein gültiger Schema-2-Datensatz ist (auch Schema 1 und 3), gilt als unbekannt und sperrt Begleiter-Starts bis 10 Minuten nach der Dateizeit; alte Restdateien werden beim ersten Zugriff entfernt.
- SDD-002: Die Boot-Prüfung im Speicher entfällt; die Zulassung hat wieder nur `now` als Option, kein Durchlauf über `mcp/generations` mehr.
- SDD-003: `executable-boot-boundary.js` samt Test und `system-boot.js` werden gelöscht, ebenso die Weitergabe von `runtimeRoot`/`bootId` und die Marke `CODEX_SHARED_ADMISSION_PROTOCOL`.
- SDD-004: Claims haben wieder das Schema-1-Format von main; die Checkpoint-Aufrufe in Starter und Installer entfallen; die Datenwurzel akzeptiert `executable-boot-boundary.json` weiter über eine lokale Konstante.
- SDD-005: `system-boot.js` verschwindet aus dem Laufzeit-Inventar; lokal installierte Entwicklungsgenerationen aus dc68ef35-Ständen bleiben dadurch aufbewahrt statt aufgeräumt.
- SDD-006: Die Beobachtung `predecessor_excluded` bleibt, die Liste der Qualifikationsbeobachtungen ändert sich nicht; die native Qualifikation muss wegen des neuen Laufzeit-Digests trotzdem später neu aufgezeichnet werden.
- SDD-007: Die Oberfläche kennt wieder nur die fünf Zustände `ready`, `pending`, `running`, `unavailable`, `stale`.
- SDD-008: Die Boot-Absätze im Probe-README entfallen, der Absatz zur fehlenden Ende-Meldung bleibt; die Probe übergibt die Attempt-ID als Text.
- Tests: Die Grenzen-Tests werden durch Tests für das neue Verhalten ersetzt (Schema-1-Claim blockiert nicht, Schema-1- und Schema-3-Datensätze sperren bis 10 Minuten, Toleranz der Datenwurzel, Claim-Format). SCN-013 und SCN-015 entfallen, SCN-009 wird angepasst. Danach folgen Build, Payload-Basis, Kompatibilität und CI auf allen drei PRs.
- Entscheidungen: Signatur, Ort der Konstante, Wegfall des Inventar-Zweigs und das Beibehalten von `predecessor_excluded` sind entschieden; die genauen Teständerungen legt der TP fest.
