# Brownfield Analysis: Companion activity structure slice

Gate: Brownfield Analysis
Type: Brownfield Analysis
Mode: `pre_implementation_analysis`
Status: `done`

## Run

- run_id: run-5735be5d-98f8-4b4f-a339-9c1166671c91
- related_ur: .agdf/control/runs/run-5735be5d-98f8-4b4f-a339-9c1166671c91/documents/UR.md
- approved_tp: .agdf/control/runs/run-5735be5d-98f8-4b4f-a339-9c1166671c91/documents/TP.md (sha256:7f438ddad968c2592fce2db5c8e8a5c952a93535a5bf0824517bca36332e8551)
- current_gate: Brownfield Analysis
- reviewer: Claude (agent, brownfield-analysis)
- reviewed_at: 2026-11-17
- code_baseline: branch `agdf/shared-companion-activity` at 0cf3f5ea, worktree `.claude/worktrees/pr80-companion-activity`, clean

## Objective

Verify the implementation path of the approved TP (T-001 to T-007) against the existing system before CD+Tests:
owners, reuse, affected interfaces, regression risk and test impact.

## Existing Owners And Reuse Path

| Task | Existing owner and evidence | Reuse strategy | Coverage today |
|---|---|---|---|
| T-001 | `plugins/agdf/host-templates/claude/companion/activity.mjs` (pure module, no imports); consumer `packages/core/lib/companion/codex-activity.js:7` via `companionActivityURL` (`packages/core/lib/resources/binding.js:6`); projection `scripts/core-projection.mjs:49,101`; manifest entry `evals/host-compatibility/manifest.json:51-57`; `scripts/host-compatibility/run.mjs` rejects unused dynamic-import bindings (`unused_dynamic_import_binding`) | `refactor`: move the file into Core unchanged, static import | `partially_done` (policy exists, owner misplaced) |
| T-002 | Claude Companion imports `./activity.mjs` (`register.mjs:19`, `view.mjs:5`); `packages/cli/scripts/claude-companion-integrity-test.js:29-40` already checks that the generated Companion imports only its own modules; `check-runtime-integrity.mjs:1668-1672` lists Companion files | `extend` both checks with a byte comparison | `not_done` (no drift check) |
| T-003 | `packages/control-ui/src/mcp/CompanionCard.tsx:3`; wildcard module declarations in `packages/control-ui/src/companion-figure.d.ts` (pattern already used for `*core/lib/control-inspect/work-situation.js`); digest list `scripts/cockpit-ui-build.mjs:29` | `extend` the existing declaration pattern | `partially_done` |
| T-004 | Two literal copies: `scripts/sync-package-assets.js:662-672` and `plugins/agdf/scripts/check-runtime-integrity.mjs:1338-1350`; the integrity script imports only Node built-ins today and ships under `generated/plugins/agdf/scripts/` (`package-contents-test.js:64-66`); Copilot ships no `scripts/` | `new` shared sibling module, both callers import it | `not_done` |
| T-005 | `withOwnedFileLock` and `lockError` with `lock_owner_status` in `packages/core/lib/owned-file-lock.js`; loops in `packages/core/lib/companion/journal.js:61-78` (50 ms, returns false) and `codex-activity.js` `withStoreLock` (250 ms); `packages/core/test/run-lock-test.js` already simulates a live owner with a lock record carrying `process.pid` | `extend` the lock owner with one helper | `partially_done` (duplicated) |
| T-006 | `codex-activity.js` `load()` uses `O_NOFOLLOW`, undefined on win32; `hasSymlinkComponent` in `packages/core/lib/control-state/contained-file.js:15` | `reuse` `hasSymlinkComponent` plus fstat/lstat identity | `partially_done` (POSIX only) |
| T-007 | `npm run build:prepare`, `scripts/payload-budget.js`, `npm run compatibility:record`/`check` | `reuse` | `fully_done` (tools exist) |

## Affected Interfaces And Data

- Projected Core layout: `lib/companion/activity.mjs` becomes `lib/companion/activity.js`; the Codex hook script keeps its
  import of `codex-activity.js`; no external interface or CLI changes.
- Generated plugin: `scripts/codex-companion-hooks.mjs` is added; `hooks/codex.json`, `companion/activity.mjs` and
  `hooks/companion-activity.mjs` keep their paths and bytes semantics.
- Copilot payload: `journal.js` and `owned-file-lock.js` change and ship there; `companion/activity.js` is removed with
  `companion/codex-activity.js`. An exact reviewed baseline change is expected.
- Data: the activity store and journal formats stay unchanged.

## Regression Risks

| Risk | Evidence | Mitigation |
|---|---|---|
| Integrity script fails to load in a profile that ships it without the new module | Script imports only built-ins today | Ship the module beside it through the existing plugin directory sync; built-runtime integrity check and package contents test |
| Companion copy drifts from Core | Two files after T-001 | Byte-equality test (T-002) and runtime comparison |
| Journal reservation semantics change | Loop returns false for any error or timeout | Helper rethrows; journal keeps `catch { return false; }`; MCP journal tests |
| Link check rejects a legitimate store on Windows | `hasSymlinkComponent` uses `lstatKindSync` | Store files are regular files written by `atomicWrite`; identity comparison only rejects a changed file |
| UI digest or compatibility evidence stale | Source changes | T-007 order: build:prepare, baseline, compatibility record/check |

## Test Impact

- Changed assertions: `package-contents-test.js` Core companion file lists and generated scripts list; Core test import path.
- New checks: SCN-002 (deviating `hooks/codex.json`), SCN-004 (byte equality), SCN-006 (helper with live owner),
  SCN-008 (linked store, skipped locally without privilege).
- Unchanged suites act as regression guard (SCN-009).

## Minimal Clean Implementation Path

T-005 and T-004 have no dependencies and go first; T-001 then T-002, T-003 and T-006; T-007 last. No parallel
structure remains: one policy file plus one checked copy, one hook profile module, one lock helper, one link check.

## Context Graph Impact

- context_graph_impact: `link_only`
- context_graph_required_action: `link` (SOT_REGISTRY row for the activity policy owner at closeout)
- context_graph_gate_effect: `none`

## Decision

- decision: pass

Owners are understood, the reuse path is clear for every task and no blocking drift or parallel structure remains.
