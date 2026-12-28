# Code Review: Companion activity structure slice

Gate: CR
Run: run-5735be5d-98f8-4b4f-a339-9c1166671c91
Reviewed change: `git diff 0cf3f5ea f66735b5` on branch `agdf/shared-companion-activity`
Reviewer: Claude (agent, code-review)
reviewed_at: 2026-11-17

## Scope Reviewed

- `packages/core/lib/companion/activity.js` (new canonical) and the byte-identical
  `plugins/agdf/host-templates/claude/companion/activity.mjs`
- `packages/core/lib/companion/codex-activity.js`, `journal.js`, `packages/core/lib/owned-file-lock.js`,
  `packages/core/lib/resources/binding.js`
- `plugins/agdf/scripts/codex-companion-hooks.mjs`, `check-runtime-integrity.mjs`
- `scripts/sync-package-assets.js`, `scripts/core-projection.mjs`, `scripts/cockpit-ui-build.mjs`
- `packages/control-ui/src/mcp/CompanionCard.tsx`, `companion-figure.d.ts`
- `evals/host-compatibility/manifest.json`, `plugins/agdf/meta/copilot-payload-baseline.json`
- Tests: `run-lock-test.js`, `codex-companion-activity-test.js`, `companion-activity-test.js`,
  `claude-companion-integrity-test.js`, `runtime-integrity-layout-test.js`, `package-contents-test.js`

## Checks

| Area | Result | Evidence |
|---|---|---|
| Behaviour preservation | pass | Policy moved verbatim plus a three-line header; hook profile object keys and order unchanged, so generated `hooks/codex.json` bytes are unchanged; journal keeps "any lock error returns false" |
| Static import, no projection special case | pass | No `companionActivityURL`, no copy of the template in the projection, manifest entry removed; `compatibility:check` 56 evaluated, 0 failed |
| Lock helper semantics | pass | Retries only while `lock_owner_status === 'live'` and time remains; other errors and errors from the work propagate unchanged; the `checkpoint` default is preserved |
| Link handling | pass | `hasSymlinkComponent` before open, `O_NOFOLLOW` where defined, descriptor identity compared with `lstat`; a link is a non-invalid error, so the quarantine repair never writes through it; `atomicWrite` additionally refuses link destinations |
| Integrity check loading | pass | The hook module is loaded with an explicit failure code like the existing helper modules; the partial-layout test still fails with the layout code first |
| Copilot profile | pass | `companion/activity.js` is removed together with `codex-activity.js`; payload growth comes only from the lock helper, and the baseline was raised exactly with a rationale |
| Hook startup cost | pass | Importing the projected `codex-activity.js` takes about 20 ms; `contained-file.js` pulls only `control-read/fs.js` |

## Normalized Findings

No applicable normalized finding was identified in the reviewed diff, so no finding rows are recorded.

## Residual Risks

- If the Codex store is replaced by `atomicWrite` exactly between `openSync` and `lstatSync` in an unlocked
  `readCodexActivity`, the identity check treats it like a swapped link and that one Cockpit poll shows no activity;
  the next poll two seconds later reads normally. Writers hold the lock, so `observeCodexActivity` is not affected.
  The window is a few microseconds and no data is lost or written.
- The file-link test case is skipped on this Windows machine for lack of the symlink privilege; the junction case
  runs locally and the file-link case needs the PR CI result.

## Decision

- decision: pass

The slice implements T-001 to T-007 as approved, preserves behaviour and leaves no open normalized finding.
