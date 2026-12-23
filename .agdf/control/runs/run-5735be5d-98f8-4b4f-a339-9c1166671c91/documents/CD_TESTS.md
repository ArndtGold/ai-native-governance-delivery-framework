# CD+Tests: Companion activity structure slice

Gate: CD+Tests
Run: run-5735be5d-98f8-4b4f-a339-9c1166671c91
Approved TP: .agdf/control/runs/run-5735be5d-98f8-4b4f-a339-9c1166671c91/documents/TP.md (sha256:7f438ddad968c2592fce2db5c8e8a5c952a93535a5bf0824517bca36332e8551)
Implementation: branch `agdf/shared-companion-activity`, commit f66735b5 on top of 0cf3f5ea (worktree `.claude/worktrees/pr80-companion-activity`), not pushed
Environment: Windows 11, Node 22.22.3
Date: 2026-11-17

## Delivered Tasks

| task_id | Result | Changed sources |
|---|---|---|
| T-001 | done | `packages/core/lib/companion/activity.js` (new canonical), `codex-activity.js` static import, `resources/binding.js`, `scripts/core-projection.mjs`, `evals/host-compatibility/manifest.json`, `packages/core/test/companion-activity-test.js`, `packages/cli/scripts/package-contents-test.js` |
| T-002 | done | `plugins/agdf/host-templates/claude/companion/activity.mjs` (byte-identical copy), `packages/cli/scripts/claude-companion-integrity-test.js`, `plugins/agdf/scripts/check-runtime-integrity.mjs` |
| T-003 | done | `packages/control-ui/src/mcp/CompanionCard.tsx`, `packages/control-ui/src/companion-figure.d.ts`, `scripts/cockpit-ui-build.mjs` |
| T-004 | done | `plugins/agdf/scripts/codex-companion-hooks.mjs` (new), `scripts/sync-package-assets.js`, `check-runtime-integrity.mjs`, `packages/cli/scripts/runtime-integrity-layout-test.js` |
| T-005 | done | `packages/core/lib/owned-file-lock.js` (`withOwnedFileLockWait`), `packages/core/lib/companion/journal.js`, `codex-activity.js`, `packages/core/test/run-lock-test.js` |
| T-006 | done | `codex-activity.js` `load()` (link check and descriptor identity), `packages/core/test/codex-companion-activity-test.js` |
| T-007 | done | `npm run build:prepare`, `plugins/agdf/meta/copilot-payload-baseline.json` (+263 bytes, exact), `npm run compatibility:record`, compatibility evidence under `docs/compatibility/` and one new observation file |

## Scenario Results

| scenario_id | criterion_id | Result | Evidence |
|---|---|---|---|
| SCN-001 | AC-001 | pass | `runtime-integrity-layout-test.js` exit 0; source and built-runtime `check-runtime-integrity.mjs` exit 0 |
| SCN-002 | AC-001 | pass | New case in `runtime-integrity-layout-test.js`: a changed Stop label fails with "Codex Companion hooks must match" |
| SCN-003 | AC-002 | pass | `git grep companionActivityURL` returns nothing outside history; Core activity tests pass; `npm run compatibility:check` 56 evaluated, 0 failed |
| SCN-004 | AC-002 | pass | `claude-companion-integrity-test.js` byte-equality assertions for source and generated copy pass; built-runtime check passes |
| SCN-005 | AC-002 | pass | `npm run typecheck` clean; Control UI vitest 380 passed; `build:mcp` part of `build:prepare` passed |
| SCN-006 | AC-003 | pass | `run-lock-test.js`: live owner waited for at least the bound, then `lock_owner_status: live` without reclaiming; unknown owner not waited for |
| SCN-007 | AC-003 | pass | MCP `test:contract` and `companion-journal.test.js` pass; `codex-companion-activity-test.js` pass |
| SCN-008 | AC-004 | pass with recorded gap | Junction case passes locally; file-link case skipped: "creating a file symlink needs a privilege on this machine"; requires the PR CI result on Linux and macOS before QA |
| SCN-009 | AC-005 | pass | Claude Companion, parity, adapter, portable plugin, package contents (1564 files), Copilot profile, negative integrity and local install tests pass; full Core suite 422 of 428 pass, 2 skipped, 4 known Windows symlink-privilege failures in untouched files (cockpit-draft-check, history-read-bounds, project-initialization twice) |

## Gaps

- SCN-008 file-link proof needs the PR CI run on Linux or macOS; it is not available locally.
- The four known Windows symlink-privilege Core failures are unchanged by this slice.
- No native host observation was captured; the slice changes no visible behaviour.

## Decision

- decision: pass

All TP tasks are implemented and every scenario passed, with SCN-008's file-link case carried as an explicit CI evidence gap.
