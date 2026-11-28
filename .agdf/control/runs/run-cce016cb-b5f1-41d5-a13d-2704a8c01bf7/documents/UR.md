# UR: Replace the Codex continuation boot boundary with a version rule

Status: draft
Gate: UR
Gate approval: open
Requirements clarification: complete
Preview requirement: none
Date: 2026-11-28
Owner: Arndt Gold

## 1. Problem

PR #84 lets the Codex Companion hand a Run over to Codex chat ("Fortsetzen") through a short-lived handoff store (`packages/core/lib/companion/codex-continuation.js`, records with `schema_version: 2`). The merged hardening commit dc68ef35 added an executable boot boundary in front of every Companion start (status, reservation, publication): `predecessorsClear` walks all retained plugin generations under `mcp/generations` and asks `executable-boot-boundary.js` whether each executable claim of an older producer belongs to the current operating-system boot.

Observed effect, reproduced with a real 0.32.0 executable claim:

- Windows has no boot id. Every claim of a producer that does not declare the shared admission protocol is `unknown`, so the Companion reports `unavailable` with `legacy_runtime` permanently. A restart does not help.
- Linux and macOS within the same boot: the Companion demands a full computer restart (`boot_restart_required`).
- A single leftover claim is enough. The launcher removes a claim only on confirmed process end; the Claude data root of the owner's machine holds 934 claims from 0.14.5 to 0.32.0.

The risk the boundary guards against does not occur with released versions. No version up to 0.32.0 (main and all tags) contains Companion continuation, so older generations never write handoff records and never start a Companion continuation. Only unreleased development states of PR #84 used a different rule (schema 1), and those already reject a schema-2 record. The boundary also caused all four CI failures of 2026-11-28 (one of them Linux-only), duplicates the generation walk with the same bounds (512/32/32768) and cannot be exercised on Windows, where the owner develops.

## 2. Goal

Companion continuation works on Windows, Linux and macOS without a restart requirement, including when executable claims of older AGDF versions exist. Coexistence with other handoff rules is secured by the record format version alone: the handoff store waits on any record that is not its own current format until that record is older than the longest handoff bound. The boot boundary and everything that only serves it is removed.

## Affected Users

- Developers who use the Codex Companion action "Fortsetzen", in particular on Windows after their first update.
- Maintainers of PR #84, #85 and #86, who carry the runtime, test and compatibility surface of the boundary.

## 3. Scope

On PR #84 (local branch `agdf/pr84-continuation-locks`), afterwards merged up into #85 and #86:

1. Version rule in `codex-continuation.js`: a record whose `schema_version` is not 2, including 1, is treated like unknown content. Companion operations for that Run wait until the file is older than the longest bound (10 minutes); then it is removed on access. Today a schema-1 record is removed immediately.
2. Remove the boot boundary: `predecessorsClear`, the projections `legacy_runtime` and `boot_restart_required`, the admission options `runtimeRoot` and `bootId` and their pass-through in `cockpit-session.js` and `mcp-dispatch-runtime.js`; `executable-boot-boundary.js` with its test; `system-boot.js` with its runtime inventory entries (`plugin-provenance.js`, `sync-plugin-runtime.js`, `compile-mcp-worker-runtime.mjs`); the checkpoint calls in `plugin-runtime.js` and `install-local-plugin.js`; the claim fields `boot_id` and `admission_protocol` and the marker `CODEX_SHARED_ADMISSION_PROTOCOL`. Executable claims return to the schema-1 body that main writes.
3. Remove the Companion states `legacy` and `legacy_restart` in `companion-continuation.ts` and `CompanionContinuationAction.tsx`, and the boot section in `scripts/native-probes/README.md`.
4. Native qualification: keep the observation `predecessor_excluded` in `CODEX_CONTINUATION_OBSERVATIONS`. It was introduced by 55ed4929, not by the boot boundary, and proves that a new plugin generation respects a predecessor's live handoff record, which the version rule keeps.
5. Keep the data root tolerance for an existing `mcp/executable-boot-boundary.json` (accepted as owned in `inspectPluginMcpDataRoot`, removed in `retirePluginMcpDataRoot`), so that machines which ran a development state can still uninstall.
6. Fix the native probe `scripts/native-probes/codex-continuation-transport.mjs`, which calls `admission.claim` with an object instead of the attempt id string.
7. Adjust tests, generated runtime outputs, payload baseline and compatibility records accordingly.

## 4. Non-Goals

- No change to handoff phases, phase bounds, the activity lease or ordinary `continue_delivery`, which stays ungated.
- No change to executable claim retention or claim cleanup.
- No re-recording of the native Codex continuation qualification in this Run; it needs a native Codex host and is named as a follow-up.
- No restructuring of the PR stack (combining #85 and #86) and no merge of any PR.
- The other hardening of dc68ef35 stays: publication wait, native MCP startup declaration, Codex origin probe and the qualification structure.

## 5. Acceptance Signals

- With a real 0.32.0 executable claim (schema 1) in the data root, Companion status, reservation and publication return `ready` or `pending`, both without a boot id (Windows) and with a boot id (Linux, macOS). No `legacy_runtime` or `boot_restart_required` appears.
- A schema-1 record and a schema-3 record each block Companion operations for their Run until they are older than 10 minutes and are then removed. Ordinary `continue_delivery` is unaffected.
- A data root that contains `mcp/executable-boot-boundary.json` still inspects as owned and retires cleanly.
- Apart from that data root tolerance, source, runtime inventory and UI contain no references to `executable-boot-boundary`, `system-boot`, `codex-shared-v1` or `boot_id`; `CODEX_CONTINUATION_OBSERVATIONS` still lists `predecessor_excluded`.
- The native probe passes the attempt id as a string.
- Existing test suites, runtime integrity, package contents and compatibility checks pass locally; CI on #84, #85 and #86 is green after merging up.

## 6. Existing Source Of Truth

- `packages/core/lib/companion/codex-continuation.js`: handoff store owner (SD of run-fc64e714).
- `packages/core/lib/companion/executable-boot-boundary.js` and `packages/cli/lib/mcp-lifecycle/system-boot.js`: introduced by dc68ef35, absent on main.
- `packages/cli/lib/mcp-lifecycle/package.js` (claim writer) and `plugin-runtime.js` (launcher, data root inspection and retirement).
- `packages/cli/lib/mcp-dispatch-runtime.js` and `packages/core/lib/control-inspect/cockpit-session.js`: admission construction.
- `packages/core/lib/runtime/plugin-provenance.js` (dispatcher runtime inventory, qualification observations), `scripts/sync-plugin-runtime.js`, `scripts/compile-mcp-worker-runtime.mjs`.
- `packages/control-ui/src/mcp/companion-continuation.ts` and `CompanionContinuationAction.tsx`.
- Owner decision at merge 1c28dc05 ("Schlank gewinnt", older-runtime check only on Companion start). On 2026-11-28 the owner asked to replace that older-runtime check with the version rule.
- Contract text change chain: Copilot payload baseline, eval fingerprints, compatibility record.

## 7. Risks And Unknowns

- Residual risk: a still running development state of PR #84 (schema 1) could trigger a second continuation within 10 minutes. Revision checks keep the Run data consistent.
- Removing `system-boot.js` changes the dispatcher runtime inventory. Brownfield Review must confirm that no released image declares it (expected: only PR #84).
- The native Codex continuation qualification becomes stale and must be re-recorded later.
- Merging up into #85 and #86 produces baseline and compatibility conflicts.

## 8. Next Step

Review this UR and approve only with:

`Approval: UR`

Brownfield Review then decides the route. No preview is required.

## AGDF Approval Summary (de; source=en)

- Problem: Die Boot-Grenze aus dc68ef35 sperrt „Fortsetzen“ im Codex-Begleiter unter Windows dauerhaft und verlangt unter Linux und macOS einen Rechnerneustart, sobald ein einziger Nachweis einer älteren AGDF-Version herumliegt. Das Risiko, gegen das sie schützt, tritt mit veröffentlichten Versionen nicht auf.
- Ziel: Fortsetzen über den Begleiter funktioniert unter Windows, Linux und macOS ohne Neustart-Forderung. Das Nebeneinander mit anderen Übergaberegeln sichert allein die Formatversion des Übergabe-Datensatzes.
- Betroffene: Entwickler, die „Fortsetzen“ im Codex-Begleiter nutzen, vor allem unter Windows; Betreuer von #84, #85 und #86.
- Umfang: Datensätze mit anderer `schema_version` (auch v1) sperren wie unbekannte Inhalte bis 10 Minuten; Boot-Grenze, Boot-ID-Weitergabe, Protokollfelder, Checkpoint-Aufrufe, `system-boot.js`, die Oberflächenzustände `legacy`/`legacy_restart` und der README-Abschnitt entfallen; die Beobachtung `predecessor_excluded` bleibt, weil sie die weiter geltende Übergaberegel zwischen Generationen belegt; die Toleranz der Datenwurzel für `executable-boot-boundary.json` bleibt; die native Probe wird korrigiert; danach Nachziehen nach #85 und #86.
- Nicht-Ziele: Keine Änderung an Übergabephasen, Grenzen, Aktivitäts-Lease, gewöhnlichem `continue_delivery` und Claim-Aufräumen; keine neue native Qualifikation in diesem Run; kein Umbau des PR-Stapels, kein Merge.
- Abnahmesignale: Mit echtem 0.32.0-Nachweis liefert der Begleiter `ready`/`pending` mit und ohne Boot-ID; v1- und v3-Datensätze sperren bis 10 Minuten und werden dann entfernt; Deinstallation mit vorhandener `executable-boot-boundary.json` klappt; keine Restbezüge außer der Toleranz; `predecessor_excluded` bleibt in der Beobachtungsliste; Tests, Integrität, Paketinhalt und Kompatibilität grün, CI auf allen drei PRs grün.
- Quellen: `codex-continuation.js`, `executable-boot-boundary.js`, `system-boot.js`, `package.js`, `plugin-runtime.js`, `mcp-dispatch-runtime.js`, `cockpit-session.js`, `plugin-provenance.js`, Laufzeit-Inventarskripte, Begleiter-Oberfläche; Entscheidung „Schlank gewinnt“ beim Merge 1c28dc05, die hier für die Prüfung älterer Laufzeiten auf deinen Wunsch ersetzt wird.
- Risiken: Ein noch laufender Entwicklungsstand von #84 könnte binnen 10 Minuten doppelt fortsetzen (Revisionsprüfung hält die Daten konsistent); das Laufzeit-Inventar ändert sich; die native Qualifikation muss später neu aufgezeichnet werden; Konflikte beim Nachziehen.
- Nächster Schritt: UR mit `Approval: UR` freigeben; danach entscheidet das Brownfield Review die Route.
