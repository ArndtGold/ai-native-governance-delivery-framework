# TP: Companion activity structure slice

Status: draft
Gate: TP
Gate approval: open
Based on: SD
Date: 2026-11-17
Owner: Maintainer
Traceability contract: criteria-chain-v1
Planning Decisions contract: tp-decisions-v1

## 1. Task List

All tasks run on the PR #80 branch `agdf/shared-companion-activity` (worktree
`.claude/worktrees/pr80-companion-activity`, base commit 0cf3f5ea); see Planning Decisions.

| task_id | Task | Owner | Dependencies |
|---|---|---|---|
| T-001 | SDD-001: move the activity policy verbatim to `packages/core/lib/companion/activity.js` with a header naming the checked Companion copy; import it statically in `packages/core/lib/companion/codex-activity.js`; remove `companionActivityURL` from `packages/core/lib/resources/binding.js` and from `renderProjectedBinding` in `scripts/core-projection.mjs`; drop the special copy step there; add `companion/activity.js` to the Copilot removal list; remove the `codex-activity.js` entry from `evals/host-compatibility/manifest.json`; point `packages/core/test/companion-activity-test.js` at the Core module; update the Core companion file lists in `packages/cli/scripts/package-contents-test.js` | Claude (agent) | none |
| T-002 | SDD-002: keep `plugins/agdf/host-templates/claude/companion/activity.mjs` byte-identical to the canonical file; add a byte-equality assertion to `packages/cli/scripts/claude-companion-integrity-test.js`; add a runtime-mode comparison of `companion/activity.mjs` with `runtime/create-agdf/runtime/core/lib/companion/activity.js` to `plugins/agdf/scripts/check-runtime-integrity.mjs` and update its companion comment | Claude (agent) | T-001 |
| T-003 | SDD-003: import `matchesActivity` from the Core module in `packages/control-ui/src/mcp/CompanionCard.tsx`; move the wildcard declaration in `packages/control-ui/src/companion-figure.d.ts` to `*core/lib/companion/activity.js`; replace the template path with the Core path in the digest list of `scripts/cockpit-ui-build.mjs` | Claude (agent) | T-001 |
| T-004 | SDD-004: add `plugins/agdf/scripts/codex-companion-hooks.mjs` exporting `codexCompanionHooks(sharedConfig)`; let `scripts/sync-package-assets.js` write `hooks/codex.json` from it; let `check-runtime-integrity.mjs` import it from its own directory and compare the complete `hooks/codex.json`; list the generated script in `package-contents-test.js`; add a deviating `hooks/codex.json` case to `packages/cli/scripts/runtime-integrity-layout-test.js` | Claude (agent) | none |
| T-005 | SDD-005: add `withOwnedFileLockWait(path, work, { waitMs, checkpoint })` to `packages/core/lib/owned-file-lock.js`; replace the loops in `packages/core/lib/companion/journal.js` (wait 50 ms, result false) and `packages/core/lib/companion/codex-activity.js` (wait 250 ms, records nothing); add a helper test with a live owner to `packages/core/test/run-lock-test.js` | Claude (agent) | none |
| T-006 | SDD-006: in `codex-activity.js` `load()`, reject a store reached through a link with `hasSymlinkComponent` before opening and an `fstat`/`lstat` identity comparison after opening, without treating it as invalid content; add a linked-store case to `packages/core/test/codex-companion-activity-test.js` that skips with the missing privilege as reason when link creation is refused | Claude (agent) | T-001, T-005 |
| T-007 | Refresh and verify: `npm run build:prepare` (MCP UI build and package assets), reviewed exact bump of `plugins/agdf/meta/copilot-payload-baseline.json` if the Copilot payload changes, `npm run compatibility:record` and `npm run compatibility:check`, the targeted suites of the Test Plan, then one commit on the PR #80 branch without push | Claude (agent) | T-001 to T-006 |

## 2. Verification Traceability

| criterion_id | design_decision_id | task_id | scenario_id | expected_result | evidence |
|---|---|---|---|---|---|
| AC-001 | SDD-004 | T-004 | SCN-001 | The generated `hooks/codex.json` equals `codexCompanionHooks(shared)` and the integrity check passes on the source plugin and the built runtime | `runtime-integrity-layout-test.js` output and the built-runtime integrity check output |
| AC-001 | SDD-004 | T-004 | SCN-002 | A `hooks/codex.json` with one changed label fails the integrity check with the Codex Companion hooks message | New negative case in `runtime-integrity-layout-test.js` |
| AC-002 | SDD-001 | T-001 | SCN-003 | No `companionActivityURL`, no dynamic import of the policy and no unused dynamic-import binding remain; Core tests import the Core module | `git grep companionActivityURL` with no result; `npm run compatibility:check` passing; Core activity tests passing |
| AC-002 | SDD-002 | T-002 | SCN-004 | The Companion copy equals the canonical file byte for byte, and the runtime check passes on the built layout | Byte-equality assertion in `claude-companion-integrity-test.js`; built-runtime integrity check output |
| AC-002 | SDD-003 | T-003 | SCN-005 | The Control UI compiles against the Core module and its Companion tests pass unchanged | `npm run typecheck` and the Control UI vitest suite in `packages/control-ui` |
| AC-003 | SDD-005 | T-005 | SCN-006 | With a live owner holding the lock, the helper waits at least the bound and then throws with `lock_owner_status: 'live'` without reclaiming | New helper test in `packages/core/test/run-lock-test.js` |
| AC-003 | SDD-005 | T-005 | SCN-007 | Journal reservations and Codex activity observations keep their current results | `packages/mcp-server` companion journal tests and `packages/core/test/codex-companion-activity-test.js` |
| AC-004 | SDD-006 | T-006 | SCN-008 | A store replaced by a link yields no activity and no write through the link; the target file stays byte-identical | Linked-store case in `codex-companion-activity-test.js` (Windows without privilege: recorded skip; Linux and macOS: PR CI) |
| AC-005 | none — behaviour-preserving regression guard defined by the existing suites | T-007 | SCN-009 | All listed suites pass with only file-location assertions changed; all host compatibility scenarios pass | Test run outputs and `npm run compatibility:record` / `npm run compatibility:check` reports |

## 3. Test Plan

Reuse: the existing activity, Codex store, Cockpit session, Claude adapter, Claude Companion, parity, integrity,
portable plugin, package contents, Copilot profile, MCP contract and Control UI suites already define the behaviour
that must not change; they are rerun, not rewritten. New checks only cover claims without proof (SCN-002, SCN-004,
SCN-006, SCN-008). Locally the four known Windows symlink-privilege Core failures stay a visible, unchanged gap;
the PR CI matrix supplies the Linux and macOS link proof before QA.

| criterion_id | scenario_id | test_route | environment | prerequisites_permissions | owner | expected_evidence | unavailable_action |
|---|---|---|---|---|---|---|---|
| AC-001 | SCN-001 | `node packages/cli/scripts/runtime-integrity-layout-test.js`; `AGDF_RUNTIME_INTEGRITY_ROOT=packages/cli/generated/plugins/agdf node packages/cli/generated/plugins/agdf/scripts/check-runtime-integrity.mjs` | Windows 11, Node 22, worktree | `npm run build:prepare` completed | Claude (agent) | Both commands exit 0 | Stop T-007 and fix the build or check before Code Review |
| AC-001 | SCN-002 | `node packages/cli/scripts/runtime-integrity-layout-test.js` (negative case) | Windows 11, Node 22, worktree | Built runtime layout | Claude (agent) | Deviation rejected with the Codex Companion hooks message | Stop and correct the check before Code Review |
| AC-002 | SCN-003 | `git grep -n companionActivityURL`; `node --test packages/core/test/companion-activity-test.js packages/core/test/codex-companion-activity-test.js`; `npm run compatibility:check` | Windows 11, Node 22, worktree | MCP dependencies installed | Claude (agent) | No grep result; tests and compatibility check pass | Stop and correct the projection before Code Review |
| AC-002 | SCN-004 | `node packages/cli/scripts/claude-companion-integrity-test.js`; built-runtime integrity check | Windows 11, Node 22, worktree | `npm run build:prepare` completed | Claude (agent) | Equality assertion and runtime check pass | Stop and resync the copy before Code Review |
| AC-002 | SCN-005 | `npm --prefix packages/control-ui run typecheck`; `npx vitest run` in `packages/control-ui`; `npm --prefix packages/control-ui run build:mcp` | Windows 11, Node 22, worktree | UI dependencies installed | Claude (agent) | Typecheck clean, all UI tests pass, build succeeds | Stop and correct the import or declaration before Code Review |
| AC-003 | SCN-006 | `node --test packages/core/test/run-lock-test.js` | Windows 11, Node 22, worktree | none | Claude (agent) | Helper test passes | Stop and correct the helper before Code Review |
| AC-003 | SCN-007 | `npm --prefix packages/mcp-server run test:contract`; companion journal tests in `packages/mcp-server/test`; `node --test packages/core/test/codex-companion-activity-test.js` | Windows 11, Node 22, worktree | MCP dependencies installed | Claude (agent) | All pass | Stop and correct the caller before Code Review |
| AC-004 | SCN-008 | `node --test packages/core/test/codex-companion-activity-test.js` locally; the same test in PR CI | Windows 11 locally; PR CI Linux and macOS | File symlink creation (privilege on Windows) | Claude (agent); CI | Pass, or a recorded skip naming the missing privilege on Windows and a pass in CI | Record the local skip as an evidence gap and require the CI result before QA |
| AC-005 | SCN-009 | Full targeted suites above plus `node --test --test-concurrency=4 packages/core/test/*-test.js`, Claude adapter, Companion, parity, portable plugin, package contents and Copilot profile scripts; `npm run compatibility:record` then `npm run compatibility:check` | Windows 11, Node 22, worktree | Built assets and MCP dependencies | Claude (agent) | All pass except the four known Windows symlink-privilege Core failures; all compatibility scenarios pass | Stop T-007 and fix the regression before Code Review |

## Planning Decisions

| Decision | Source | Status | Resolution | Owner |
|---|---|---|---|---|
| Branch that carries the slice | SD: Branch that carries the slice | resolved | The PR #80 branch `agdf/shared-companion-activity` in its existing worktree: the slice consolidates structures that PR #80 introduces and a stacked branch would depend on the unmerged PR anyway; one commit, no push without a separate decision | Maintainer |
| Order of derived refreshes (UI build, package assets, Copilot baseline, compatibility record) | SD: Order of derived refreshes (UI build, package assets, Copilot baseline, compatibility record) | resolved | `npm run build:prepare` first (MCP UI build, then package asset sync), then the reviewed Copilot baseline bump when the sync reports growth, then `npm run compatibility:record` and `npm run compatibility:check`, then the test suites | Maintainer |

## 4. Brownfield Scope

Inspect before implementation: `packages/core/lib/companion/codex-activity.js`, `journal.js`, `run-view.js`;
`packages/core/lib/owned-file-lock.js`; `packages/core/lib/control-state/contained-file.js`;
`packages/core/lib/resources/binding.js`; `scripts/core-projection.mjs`; `scripts/sync-package-assets.js`;
`scripts/cockpit-ui-build.mjs`; `plugins/agdf/scripts/check-runtime-integrity.mjs`;
`plugins/agdf/host-templates/claude/companion/activity.mjs`, `register.mjs`, `view.mjs`;
`packages/control-ui/src/mcp/CompanionCard.tsx`, `companion-figure.d.ts`; `evals/host-compatibility/manifest.json`;
`packages/cli/scripts/package-contents-test.js`, `runtime-integrity-layout-test.js`,
`claude-companion-integrity-test.js`.

## 5. Out Of Scope

- UR parts A (concept limits), B (native host verification) and D (tests and process).
- Any change to visible behaviour, store format, hook events, timeouts or labels.
- Pushing the branch or changing the pull request; that needs a separate decision.

## 6. Risks And Blockers

- Block: any change to a display expectation or compatibility scenario result.
- Revise: a Copilot payload growth without a reviewed exact bump; a missing CI link result before QA.
- Warn: local Windows link cases skipped for lack of privilege; the four known Windows symlink-privilege Core failures.

## 7. Next Step

Review this task and test plan and approve only with:

`Approval: TP`

## AGDF Approval Summary (de; source=en)

- Ziel: Die vier Strukturthemen werden in sieben Aufgaben auf dem PR-#80-Branch umgesetzt und mit neun Szenarien belegt, ohne Verhaltensänderung.
- Umfang: T-001 verlegt die Aktivitätsregeln in den Core und entfernt Sonderbindung, Sonderkopie und Manifest-Eintrag; T-002 sichert die Companion-Kopie per Byte-Vergleich im Test und in der Laufzeitprüfung; T-003 stellt die Control-UI auf das Core-Modul um; T-004 führt das Hook-Profil-Modul für Paketbau und Integritätsprüfung ein; T-005 führt den gemeinsamen Warte-Helfer ein; T-006 härtet das Lesen des Aktivitätsspeichers gegen Links; T-007 baut neu, hebt bei Bedarf die Copilot-Baseline an, zeichnet die Kompatibilitätsnachweise auf, testet und committet ohne Push.
- Entscheidungen: Umsetzung auf dem PR-#80-Branch im bestehenden Worktree; Reihenfolge build:prepare, Baseline, compatibility:record und check, dann Tests.
- Prüfung: Neue Nachweise für abweichende hooks/codex.json, Byte-Gleichheit der Companion-Kopie, Warte-Helfer mit lebendem Sperrinhaber und verlinkten Speicher; alle bestehenden Suiten und Kompatibilitätsszenarien als Regressionsschutz; Link-Fälle unter Windows ohne Recht als dokumentierte Lücke mit CI-Nachweis vor QA.
