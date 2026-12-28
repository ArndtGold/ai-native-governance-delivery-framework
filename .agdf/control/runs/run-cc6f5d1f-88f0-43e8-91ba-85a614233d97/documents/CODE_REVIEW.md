# Code Review: Run every Core test file in CI and guard against orphaned tests (final, incl. delta)

Gate: Quick Task Execution
Type: CR
Run: run-cc6f5d1f-88f0-43e8-91ba-85a614233d97
Reviewed change: `git diff 594bf666..63b5ae36` on `agdf/core-tests-in-ci` (commits c333ac6c, 1c9f6175, merge 63b5ae36), merged into `main` as dc0cb8ba via PR #81
Supersedes: the first review of c333ac6c in this Run; its checks are carried forward unchanged below
Reviewer: Claude (agent, code-review)
reviewed_at: 2026-11-18

## Scope Reviewed

- c333ac6c: npm chain wiring in `packages/cli/package.json` (new `test:cockpit-core`; extended `test:run-step-transaction`,
  `test:run-revision`, `test:control-state`), `scripts/ci-test-domains.mjs`, `plannedTestFiles()` /
  `uncoveredCoreTests()` / `CI_EXEMPT_CORE_TESTS` in `scripts/ci-plan.mjs`, the contract case in
  `scripts/ci-plan-test.mjs`, duration hints in `scripts/ci-duration-baseline.json`, compatibility evidence
- 1c9f6175: `packages/core/test/control-read-snapshot-test.js`, Windows-only restore on a later timestamp tick
- 63b5ae36: merge of `main` (PR #80) with regenerated compatibility evidence

## Checks

| Area | Result | Evidence |
|---|---|---|
| Coverage | pass | `uncoveredCoreTests()` returns `[]` before and after the merge; the two Companion activity tests from PR #80 stay in `test:companion-run-view` |
| No second test list | pass | planned files derive from `testInventory()`; one shared `plannedTestFiles()` |
| Exception handling | pass | one reasoned entry (`expanded-source-revision-test.js`); the contract rejects missing files, missing reasons and exempted files that CI runs |
| Partition budget | pass | all costs within 360 s; test jobs per lane 49/72/49 |
| Delta 1c9f6175 | pass | confined to the `restore` branch of one test; the other three mutations and all assertions unchanged; the comment states the Windows reason (no ctime in the win32 signature, mtime kept within one tick); 40 of 40 local runs pass |
| Delta merge 63b5ae36 | pass | `packages/cli/package.json` merged without conflict and keeps both sides' intent; generated evidence regenerated, not hand-merged; CI plan 15/15, verification 29/29, package contents passed (1564 files) |
| PR CI on 63b5ae36 | pass | 191 checks green; `cockpit-draft-check` SCN-004/006 ok on Win22 and Linux22, `history-read-bounds` ok on Win22, Linux22 and Linux24, `control-read-snapshot` SCN-013 ok on Win22 and Linux22 |

## Normalized Findings

No applicable normalized finding remains. The first CI run exposed one Windows-only test defect in
`control-read-snapshot-test.js`, fixed in 1c9f6175 and confirmed green by the final CI.

## Residual Risks

- `expanded-source-revision-test.js` stays outside CI by its reasoned exception until it accepts cell selectors.
- Duration hints come from one local Windows run; CI timestamps remain the duration evidence.
- `CI / MCP timing · Win22` (`performance.test.js`, cold `tools/list` p95) failed once on the first run and passed
  afterwards; it is unrelated to this change but shows a tight Windows timing margin.

## Decision

- decision: pass
