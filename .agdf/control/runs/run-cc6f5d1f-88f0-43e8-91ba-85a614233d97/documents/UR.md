# UR: Run every Core test file in CI and guard against orphaned tests

Status: draft
Gate: UR
Gate approval: open
Requirements clarification: complete
Preview requirement: none
Date: 2026-11-17
Owner: AGDF maintainer

## 1. Problem

CI derives its test partitions only from npm scripts: `scripts/ci-plan.mjs` expands the `scripts` chains of
`package.json`, `packages/cli/package.json` and `packages/mcp-server/package.json`, and
`scripts/ci-test-domains.mjs` assigns them to areas. A test file that no npm script names never runs in CI, and
nothing reports it.

On `main` (594bf666) 23 of 96 Core test files in `packages/core/test/` are named by no npm script, no glob and no
other runner: `artefact-template-resolver`, `cockpit-changes`, `cockpit-context`, `cockpit-document-state`,
`cockpit-draft-check`, `cockpit-inventory-presentation`, `cockpit-list`, `cockpit-provenance`,
`cockpit-publication`, `cockpit-scoped-read`, `cockpit-session`, `cockpit-summary`, `control-cockpit-projection`,
`control-read-provider`, `control-read-snapshot`, `control-scoped-capture`, `history-read-bounds`,
`large-run-revision`, `run-model-command`, `run-model-journey`, `run-model-source-revision`, `run-model` and
`run-title` (each `<name>-test.js`). Some date back to 2026-10-09, the newest to 2026-11-12. Their only other
mentions are archived run evidence.

A green CI therefore says nothing about these areas (Cockpit, control reads, run model, run titles, history
bounds). The gap recurs: PR #80 added two Core tests without wiring them and only noticed it during QA.

## 2. Goal

Every Core test file runs in at least one CI partition, and a new Core test file that is not reachable from an npm
chain fails CI with a message that names the file and the place to add it. Tests that fail once they run are either
fixed or reported with a concrete cause, so a green CI again covers the Core test directory.

## Affected Users

- Maintainers and contributors who rely on a green PR CI before merging.
- Reviewers and AGDF QA gates that cite CI results as evidence.

## 3. Scope

- Wire each of the 23 orphaned Core test files into an existing npm chain of the matching CI area
  (`scripts/ci-test-domains.mjs`), preferring existing chains over new scripts.
- Add a guard to the existing CI plan contract (`scripts/ci-plan-test.mjs` or its owner) that fails when a
  `packages/core/test/*-test.js` file is reachable from no npm script. An exception is possible only through an
  explicit, commented allowlist entry with a reason.
- Run the newly wired chains. Fix real defects that the first runs reveal, within the tested code or the test.
  Report environment-only failures separately (for example missing symlink privilege on a local Windows machine).
- Refresh generated evidence the manifest change requires (host compatibility record).
- Deliver on a branch from `main` with its own PR, separate from PR #80.

## 4. Non-Goals

- Test files outside `packages/core/test/` (CLI scripts, evals, MCP server, Control UI); the guard may be built so
  it can later extend to them, but extending it is not part of this UR.
- Changing the CI matrix, its platforms (for example adding macOS) or the partition balancing.
- Redesigning or rewriting tests beyond what a revealed defect requires.
- The two Companion activity tests that PR #80 already wires (`companion-activity-test.js`,
  `codex-companion-activity-test.js`).

## 5. Acceptance Signals

- A script listing shows that every `packages/core/test/*-test.js` on the branch is named by an npm chain that
  `scripts/ci-plan.mjs` places into a CI partition.
- The guard fails on a deliberately unwired test file and names it; it passes on the branch.
- The PR CI for the branch is green on Linux (Node 22 and 24) and Windows, with the formerly orphaned files
  visibly executed in the job logs.
- Every test that failed on its first run has a recorded cause and either a fix or an explicit, reviewed
  exception.

## 6. Existing Source Of Truth

- `scripts/ci-plan.mjs` (CI partitions from npm scripts, "CI test coverage mismatch" guard),
  `scripts/ci-test-domains.mjs` (area assignment), `scripts/ci-plan-test.mjs` (CI plan contract).
- npm chains in `package.json` and `packages/cli/package.json`; `.github/workflows/verify-agdf.yml`.
- Host compatibility evidence under `docs/compatibility/` and `evals/host-compatibility/observations/`, which
  fingerprints package manifests (`npm run compatibility:record` / `compatibility:check`).

## 7. Risks And Unknowns

- Tests that never ran in CI may fail on first execution; the number and size of the needed fixes is unknown
  and could enlarge the change. Brownfield Review should size this by running them once.
- Some tests may need generated assets or a specific build order (`npm run build:prepare`) and must sit in a
  chain that provides them.
- Added tests lengthen CI partitions; long-running files (for example `large-run-revision-test.js`) may need an
  isolated or balanced placement.
- On a local Windows machine without symlink privilege `history-read-bounds-test.js` and
  `cockpit-draft-check-test.js` fail with EPERM; CI's Windows runner is expected to have the privilege.
- Merge order with PR #80: whichever merges second must keep the guard green; PR #80 already wires its own files.

## 8. Next Step

Review this UR and approve only with:

`Approval: UR`

After approval, Brownfield Review runs the orphaned files once, sizes the fixes and decides the delivery route.

## AGDF Approval Summary (de; source=en)

- Problem: Die CI baut ihre Partitionen nur aus npm-Skripten; 23 der 96 Core-Testdateien auf main stehen in keinem Skript und laufen daher nie in der CI (u. a. Cockpit, Control-Lesen, Run-Modell, Run-Titel, History-Grenzen). PR #80 hat dieselbe Lücke erneut erzeugt.
- Ziel: Jede Core-Testdatei läuft in mindestens einer CI-Partition, und eine neue, nicht eingebundene Core-Testdatei lässt die CI mit einem klaren Hinweis scheitern; Tests, die beim ersten Lauf scheitern, werden repariert oder mit konkreter Ursache gemeldet.
- Betroffene: Maintainer und Mitwirkende, die sich auf eine grüne PR-CI verlassen, sowie Reviews und QA-Gates, die CI-Ergebnisse als Nachweis nutzen.
- Umfang: 23 Dateien in passende bestehende npm-Ketten einbinden, Schutzprüfung im CI-Plan-Vertrag mit begründeter Ausnahmeliste, beim ersten Lauf aufgedeckte Defekte beheben, Kompatibilitätsnachweise erneuern, eigener Branch und PR von main.
- Nicht-Ziele: Tests außerhalb von packages/core/test, Änderungen an CI-Matrix oder Plattformen (z. B. macOS), Neuschreiben von Tests, die beiden schon in PR #80 eingebundenen Companion-Tests.
- Akzeptanzsignale: Auflistung zeigt jede Core-Testdatei in einer CI-Partition; die Schutzprüfung scheitert bei einer absichtlich nicht eingebundenen Datei und besteht auf dem Branch; PR-CI grün auf Linux und Windows mit sichtbar ausgeführten Dateien; jeder Erstlauf-Fehler hat Ursache und Fix oder geprüfte Ausnahme.
- Quellen: scripts/ci-plan.mjs, scripts/ci-test-domains.mjs, scripts/ci-plan-test.mjs, npm-Ketten in package.json und packages/cli/package.json, Kompatibilitätsnachweise.
- Risiken: Unbekannter Reparaturaufwand für lange nicht ausgeführte Tests; Abhängigkeit von generierten Assets; längere CI-Partitionen; lokale Windows-EPERM-Fehler; Merge-Reihenfolge mit PR #80.
- Nächster Schritt: Nach Approval: UR führt der Brownfield Review die Dateien einmal aus, schätzt die Reparaturen ein und legt den Lieferweg fest.
