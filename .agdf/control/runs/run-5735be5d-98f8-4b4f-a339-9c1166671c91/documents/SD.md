# SD: Companion activity structure slice

Status: draft
Gate: SD
Gate approval: open
Based on: PRD
Date: 2026-11-17
Owner: Maintainer
Traceability contract: criteria-chain-v1
Design Decisions contract: sd-decisions-v1

## 1. Solution Overview

The slice consolidates four structures without changing behaviour:

1. The activity policy moves to Core (`packages/core/lib/companion/activity.js`). Core imports it statically; the
   Claude Companion keeps a byte-identical, checked copy because it must not import Core; the Control UI imports
   the Core module directly.
2. The Codex Companion hook profile lives in one module shipped beside the runtime integrity check
   (`plugins/agdf/scripts/codex-companion-hooks.mjs`). The package build writes `hooks/codex.json` from it and the
   integrity check compares against it.
3. `packages/core/lib/owned-file-lock.js` gains one bounded wait helper for a live lock owner, used by the Companion
   journal reservations and the Codex activity store.
4. The Codex activity store read rejects links on every platform with the existing Core link check plus an identity
   comparison between the opened descriptor and the path.

## 2. Ownership And Source Of Truth

- Activity policy: `packages/core/lib/companion/activity.js` (Core companion owner) becomes canonical; the Claude
  Companion copy `plugins/agdf/host-templates/claude/companion/activity.mjs` is derived and checked.
- Codex hook profile: `plugins/agdf/scripts/codex-companion-hooks.mjs` (plugin runtime scripts owner).
- Locking: `packages/core/lib/owned-file-lock.js` stays the only lock owner.
- Link checks: `packages/core/lib/control-state/contained-file.js` (`hasSymlinkComponent`) stays the link-check owner.
- Generated layout: `scripts/sync-package-assets.js` and `scripts/core-projection.mjs` stay the propagation owners.
- Run state, gates and approvals keep their existing Core owners; activity stays display-only.
- `.agdf/control/SOT_REGISTRY.md` gains one row for the activity policy owner at closeout (Brownfield link_only).

## 3. Architecture Decisions

- SDD-001: Move the activity policy verbatim to `packages/core/lib/companion/activity.js`; `codex-activity.js` imports it statically from `./activity.js`; remove `companionActivityURL` from `packages/core/lib/resources/binding.js` and from the projected binding in `scripts/core-projection.mjs`, remove the special copy step there and the `codex-activity.js` dynamic-import entry in `evals/host-compatibility/manifest.json`, and remove `companion/activity.js` from the Copilot projection together with `companion/codex-activity.js`; rationale: Core owns host-neutral runtime rules and projects `lib/` wholesale, so a static import removes the top-level await and every projection special case, and the host compatibility closure rejects unused dynamic-import bindings; consequence: the Claude Companion needs a derived copy (SDD-002) and the projected Core layout changes from `lib/companion/activity.mjs` to `lib/companion/activity.js`.
- SDD-002: Keep `plugins/agdf/host-templates/claude/companion/activity.mjs` as a byte-identical copy of the canonical file; `packages/cli/scripts/claude-companion-integrity-test.js` asserts byte equality, and `plugins/agdf/scripts/check-runtime-integrity.mjs` asserts in runtime mode that `companion/activity.mjs` equals the shipped `runtime/create-agdf/runtime/core/lib/companion/activity.js` whenever both exist; rationale: SDD-010 forbids Core imports from the Companion and source-mode Companion tests load the template directory directly, so a checked copy keeps a single authority; consequence: contributors edit the canonical file and copy it, and a forgotten copy fails the test or the runtime check instead of shipping.
- SDD-003: `packages/control-ui/src/mcp/CompanionCard.tsx` imports `matchesActivity` from the canonical Core module, the wildcard type declaration in `packages/control-ui/src/companion-figure.d.ts` moves to `*core/lib/companion/activity.js`, and `scripts/cockpit-ui-build.mjs` digests the Core path instead of the template copy; rationale: the Control UI already consumes Core modules this way, for example `work-situation.js`; consequence: the MCP UI source digest changes once and the UI build must be refreshed.
- SDD-004: Define the Codex Companion hook profile once in `plugins/agdf/scripts/codex-companion-hooks.mjs`, exporting `codexCompanionHooks(sharedConfig)` that returns the complete Codex hooks configuration (shared hooks plus the `PostToolUse`, `Stop` and `Interrupt` observers with command, Windows command, timeout, matcher and labels); `scripts/sync-package-assets.js` writes `hooks/codex.json` from it, and `check-runtime-integrity.mjs` imports it from its own directory and compares the whole `hooks/codex.json`; rationale: the module ships beside the integrity script wherever that script ships, so the self-contained check keeps running with only shipped files; consequence: the generated `scripts/` directory gains one file and the package contents inventory lists it.
- SDD-005: Add `withOwnedFileLockWait(path, work, { waitMs, checkpoint })` to `packages/core/lib/owned-file-lock.js`; it retries `withOwnedFileLock` while the error reports `lock_owner_status: 'live'` and the bounded wait has time left, sleeping at most 5 ms per step, and rethrows otherwise; the journal reservations keep their wait bound and return false on failure, the Codex activity store uses 250 ms and records nothing on failure; rationale: identical semantics belong next to the only lock owner and remove the duplicated loop; consequence: shared Core files that also ship in the Copilot profile change, so the exact Copilot payload baseline needs a reviewed bump.
- SDD-006: The Codex activity store `load()` rejects links on every platform: it checks `codex-activity.json` with `hasSymlinkComponent` relative to the companion directory before opening, keeps `O_NOFOLLOW` where the platform defines it, and after opening compares the descriptor `fstat` identity (dev, ino) with an `lstat` of the path; a link or mismatch is an ordinary read error that is neither treated as invalid content nor overwritten; rationale: reuses the existing Core link check, and the identity comparison closes the check-to-open window on Windows, where a no-follow open is unavailable; consequence: one extra `lstat` per read, and a linked store stays unreadable until a person removes the link.

## 4. Integration Points

- Claude Companion: `register.mjs` and `view.mjs` keep importing `./activity.mjs`; the generated `companion/activity.mjs`
  is the checked copy.
- Codex hook script `plugins/agdf/host-templates/codex/companion-activity.mjs`: unchanged; it imports the projected Core
  `codex-activity.js`, which now imports `./activity.js`.
- Cockpit session `packages/core/lib/control-inspect/cockpit-session.js`: unchanged consumer of `readCodexActivity`.
- Companion journal `packages/core/lib/companion/journal.js`: reservation writes use SDD-005.
- Control UI: `CompanionCard.tsx`, `companion-figure.d.ts`, the MCP UI build digest (`scripts/cockpit-ui-build.mjs`).
- Packaging: `scripts/sync-package-assets.js`, `scripts/core-projection.mjs`, `packages/cli/scripts/package-contents-test.js`
  (Core companion file lists and generated scripts), `plugins/agdf/meta/copilot-payload-baseline.json`.
- Compatibility: `evals/host-compatibility/manifest.json` and the recorded evidence under `docs/compatibility/`.

## 5. Constraints And Compatibility

- The Claude Companion imports no Core module (SDD-010).
- `check-runtime-integrity.mjs` keeps running inside an installed plugin with Node built-ins and sibling shipped files.
- The activity store format, hook events, timeouts, labels and all visible behaviour stay unchanged.
- Generated entry points `companion/activity.mjs`, `hooks/codex.json` and `hooks/companion-activity.mjs` keep their paths.
- The Copilot payload baseline stays exact; any growth is raised with a rationale.
- Host compatibility evidence is re-recorded after the source change.
- Windows and POSIX are both supported; file symlink creation may need a privilege on Windows.

## 6. Test And Evidence Strategy

Reuse first: the activity policy, Codex store, Cockpit session, Claude adapter, Claude Companion, parity and integrity,
runtime integrity layout, portable plugin, package contents, Copilot profile and Control UI suites already cover the
behaviour that must not change (AC-005); they run unchanged except file location assertions.

New proof only where a claim is not yet covered:

- AC-001: a runtime integrity layout case with a deviating `hooks/codex.json` must fail, and the existing passing case
  proves the build and the check agree.
- AC-002: a byte-equality assertion between the canonical policy and the Companion copy; the runtime check covers the
  built layout; the host compatibility closure proves no dynamic import remains.
- AC-003: a unit test of `withOwnedFileLockWait` with a live owner (nested lock in the same process) that gives up after
  its bound, plus the existing journal and Codex store tests for unchanged caller results.
- AC-004: a Codex store test with a linked store that reads nothing and writes nothing through the link; where link
  creation lacks a privilege (Windows without developer mode) the case is skipped with that reason and relies on CI.

Placement: all targeted checks run locally on Windows before Code Review; the PR CI matrix provides the Linux and
macOS link cases before QA. The full local Core suite keeps its four known Windows symlink-privilege failures as a
visible gap, unchanged by this slice. Compatibility record and check run after the build preparation.

## 7. Acceptance Traceability

| criterion_id | design_response | source_of_truth | design_decision_ids | compatibility_risk |
|---|---|---|---|---|
| AC-001 | One hook profile module drives the build output and the integrity expectation | `plugins/agdf/scripts/codex-companion-hooks.mjs`, plugin runtime scripts owner | SDD-004 | Generated scripts directory gains one file; mitigated by package contents and runtime integrity tests |
| AC-002 | Canonical Core policy with static import, checked Companion copy and Control UI import of the Core module | `packages/core/lib/companion/activity.js`, Core companion owner | SDD-001, SDD-002, SDD-003 | Projected Core file name changes; mitigated by package contents, compatibility record and runtime check |
| AC-003 | Shared bounded wait helper used by journal reservations and the activity store | `packages/core/lib/owned-file-lock.js`, lock owner | SDD-005 | Shared Copilot-shipped bytes change; mitigated by an exact, reviewed baseline bump |
| AC-004 | Link check before open plus descriptor identity comparison after open | `packages/core/lib/control-state/contained-file.js` and `packages/core/lib/companion/codex-activity.js` | SDD-006 | One extra lstat per read; none for data or format |
| AC-005 | Existing suites and compatibility scenarios as the unchanged regression guard | Existing test owners and `scripts/host-compatibility/run.mjs` | none — no new design decision; the slice is behaviour-preserving and the existing suites define the expected behaviour | none — only file location assertions change |

## 8. Risks And Open Questions

- A contributor edits the Companion copy instead of the canonical file: the byte-equality test and the runtime check
  fail before release.
- Local Windows runs cannot create file symlinks without a privilege; the link cases rely on CI there.
- The slice builds on the unmerged PR #80 code line; the branch choice is a TP decision.

## Design Decisions

| Decision | Timing | Status | Resolution | Owner |
|---|---|---|---|---|
| Canonical location of the activity policy and its projection into the Claude Companion | before_sd | resolved | `packages/core/lib/companion/activity.js` with a byte-identical, checked Companion copy (SDD-001, SDD-002) | Maintainer |
| Single source location of the Codex hook profile | before_sd | resolved | `plugins/agdf/scripts/codex-companion-hooks.mjs` shipped beside the integrity check (SDD-004) | Maintainer |
| Branch that carries the slice | later_tp | deferred | TP chooses between the PR #80 branch and a branch stacked on it; this is execution placement, not architecture | TP author |
| Order of derived refreshes (UI build, package assets, Copilot baseline, compatibility record) | later_tp | deferred | TP sequences the existing propagation commands; the commands themselves are fixed by SDD-001 to SDD-005 | TP author |

## 9. Next Step

Review this solution design and approve only with:

`Approval: SD`

## AGDF Approval Summary (de; source=en)

- Ziel: Die vier Strukturen des Slices existieren jeweils genau einmal, ohne dass sich Verhalten, Speicherformat oder Hook-Ereignisse ändern.
- Umfang: Aktivitätsregeln wandern nach packages/core/lib/companion/activity.js und werden statisch importiert; die Claude-Companion behält eine byte-identische, geprüfte Kopie; die Control-UI importiert das Core-Modul; das Codex-Hook-Profil entsteht aus plugins/agdf/scripts/codex-companion-hooks.mjs für Paketbau und Integritätsprüfung; ein gemeinsamer Warte-Helfer in owned-file-lock.js bedient Journal und Aktivitätsspeicher; das Lesen des Aktivitätsspeichers weist Links auf allen Plattformen zurück.
- Entscheidungen: Ort der Aktivitätsregeln und des Hook-Profils sind festgelegt; Branch und Reihenfolge der abgeleiteten Aktualisierungen entscheidet der TP.
- SDD-001: Kanonische Aktivitätsregeln im Core mit statischem Import; Bindung companionActivityURL, Sonderkopie, Manifest-Eintrag für den dynamischen Import und die Copilot-Kopie entfallen.
- SDD-002: Die Companion-Kopie bleibt byte-identisch und wird im Integritätstest und in der Laufzeitprüfung gegen die Core-Datei verglichen.
- SDD-003: Die Control-UI importiert das Core-Modul; Typdeklaration und UI-Digest folgen dem neuen Pfad.
- SDD-004: Ein ausgeliefertes Modul neben der Integritätsprüfung liefert die vollständige Codex-Hook-Konfiguration für Paketbau und Prüfung.
- SDD-005: withOwnedFileLockWait wartet begrenzt auf einen lebenden Sperrinhaber; Journal und Aktivitätsspeicher behalten ihr jeweiliges Fehlerergebnis; die exakte Copilot-Baseline wird begründet angehoben.
- SDD-006: Der Aktivitätsspeicher wird vor dem Öffnen auf Links geprüft und nach dem Öffnen über die Dateiidentität abgeglichen; ein Link wird weder gelesen noch überschrieben.
