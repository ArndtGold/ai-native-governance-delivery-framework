# OR: Run every Core test file in CI and guard against orphaned tests

Gate: OR
Type: Orchestration Report
Report mode: OR-lite
Status: done
Run: run-cc6f5d1f-88f0-43e8-91ba-85a614233d97

## Result

Every Core test file in `packages/core/test/` now runs in a CI partition, except one reasoned exception, and a new
unwired Core test fails CI with its name. Delivered through PR #81, merged into `main` as dc0cb8ba (commits c333ac6c,
1c9f6175, merge 63b5ae36):

- 24 previously orphaned files wired by area: new `test:cockpit-core` (15 Cockpit and control-read tests, MCP &
  Cockpit), extended `test:run-step-transaction`, `test:run-revision` and `test:control-state`.
- `plannedTestFiles()`, `uncoveredCoreTests()` and `CI_EXEMPT_CORE_TESTS` in `scripts/ci-plan.mjs`, with a CI plan
  contract case that names an unwired file and rejects stale or unreasoned exceptions.
- One reasoned exception: `expanded-source-revision-test.js` (all 22 cells in one process, beyond the 360 s budget).
- One Windows-only test defect found by the first CI run (`control-read-snapshot-test.js`, restore within one
  timestamp tick) fixed in the test; no product code changed.

Quality outlook: low residual risk; the guard prevents the gap from recurring, and the remaining exception and the
local duration hints are explicit and visible.

## Evidence

- Code Review (final, incl. delta): pass, no normalized finding (`CODE_REVIEW.md`).
- PR CI on 63b5ae36: 191 checks green on Linux (Node 22, 24) and Windows; formerly orphaned files observed in job
  logs, among them `cockpit-draft-check` and `history-read-bounds` (both EPERM locally) and `control-read-snapshot`.
- Local: CI plan contract 15/15, `npm run test:verification` 29/29, package contents passed, compatibility 56/0;
  changed chains pass apart from the two known local EPERM cases.

## Risk

- `expanded-source-revision-test.js` stays outside CI until it accepts cell selectors like its MCP counterpart.
- Duration hints come from one local Windows run; CI timestamps remain the duration evidence.
- `CI / MCP timing · Win22` (`performance.test.js`) failed once on the first run and passed afterwards; unrelated to
  this change, but its Windows margin is tight.

## Next Step

None required for this Run. Optional follow-ups: give `expanded-source-revision-test.js` cell selectors and remove the
exception; extend the guard to test files outside `packages/core/test/`.
