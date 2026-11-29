# Code Review

- decision: pass
- run_id: run-92ac6d5e-c83b-4f76-9cdc-79ebf139561e
- mode: quick_task (Compact Delivery)
- reviewer: Claude (agent)
- reviewed_at: 2026-11-29

Reviewed diff: working tree on `agdf/browser-spec-remaining-failures` (base 9b0e71ed, PR #87 branch `agdf/browser-fixture-windows-paths`): `packages/control-ui/test/browser/{decision-close-integration,preview-review,sdk-trace}.spec.mjs`, 9 insertions, 6 deletions.

## Code Review

- decision: pass
- findings: No defect, regression or security finding. The three changes are confined to Playwright test files and each addresses one named failure without removing or weakening an assertion.
- evidence: Windows 11 runs listed under Verification; the cause of each failure is shown by a reproduction before the change and its absence after it.
- missing_evidence: The specs were not run on Linux or macOS (Playwright is not part of CI). `pathToFileURL(...).href` and `server.closeAllConnections()` behave the same there; the expectation change does not depend on the platform.
- risks: Other `sdk-trace` cases use the same HTTP teardown without `closeAllConnections()` and did not hang in 16 combined runs; they are listed under Out-Of-Scope Observations.
- required_next_step: Record this review, commit and open the stacked pull request, then OR-lite after green CI.

## Changes And Causes

1. `decision-close-integration.spec.mjs` (case at line 88): the generated ES module imported the dispatcher runtime, the server entry and the cockpit resource as raw absolute paths through `JSON.stringify(join(...))`. Node on Windows rejects such specifiers with `ERR_UNSUPPORTED_ESM_URL_SCHEME`. The three imports now use `JSON.stringify(pathToFileURL(join(...)).href)`; `pathToFileURL` joins the existing `node:url` import. On POSIX the file URL resolves to the same module.
2. `preview-review.spec.mjs` (`beforeAll`, line 40): the setup expected `fixture.f.record(true).value.outcome` to be `recorded`. `record` is `recordGate('PRD', ...)` in `packages/cli/scripts/fixtures/prd-definition.js`, which sends `artefact.record` through `agdf-record`; its typed result outcome is one of `accepted`, `already_applied`, `rejected`, `recovery_required`, `effect_unknown` (result schema of the MCP operation contract), so `recorded` can never occur. The Core tests for the same fixture call expect `accepted` (`packages/core/test/preview-session-test.js` line 20, `packages/core/test/preview-presentation-test.js` lines 30 and 113, `packages/cli/scripts/prd-definition-test.js` lines 39 to 56). The expectation is now `accepted`; the 736, 360 and 320 px cases then run and pass without further change.
3. `sdk-trace.spec.mjs` (case at line 945, teardown): the case blocked, it was not slow. With temporary timestamps (removed again) the hanging runs showed every tool request completed, `closeAgdfRuntime()` returned after about 3 ms, and `server.close()` then took about 57 s until Playwright closed the page at the 60 s timeout. Two or three page connections were still open at that point. Node closes only connections it sees as idle when `close()` is called, so a browser keep-alive socket that is not idle at that instant keeps `close()` open. After `closeAgdfRuntime()` every tool reply has settled, so the teardown now calls `server.closeAllConnections()` right after `server.close(resolve)`. The case timeout is unchanged.

## Verification

| Run | Command | Result |
|---|---|---|
| Before, five specs together (run-e5515337 at 3103dfda, same spec code) | `npx playwright test` with `decision-card`, `decision-close-integration`, `mcp-errors`, `preview-review`, `sdk-trace` | 32 passed, 3 failed, 2 did not run (3.3 min) |
| Before, repeated on 9b0e71ed | same command, four more runs | one run with the same 3 failures; three runs with 33 passed, 2 failed, 2 did not run (case 945 passed); case 945 hung in 2 of 5 runs in total |
| Import and expectation fixed, teardown unchanged | same command, six runs | case 945 hung in 2 of 6 runs (1.0 min timeout each); all other cases passed |
| Case 945 alone | `npx playwright test test/browser/sdk-trace.spec.mjs:945 --repeat-each=20`, once idle and once under eight CPU busy loops | 40 of 40 passed |
| All three fixes | five-spec command, five runs | 37 of 37 passed in each run (2.3 to 2.4 min); case 945 took 2.6 to 3.2 s |
| CI scope | `packages/control-ui/vitest.config.mjs` includes only `test/*.test.tsx` | the changed files are not loaded by any CI stage |

## Reviewed Behavior And Error Paths

- The generated module is written to the fixture root and started as a separate Node process through `withStdioClient`; only the three import specifiers change, the module body and its qualification flags are unchanged.
- The expectation change keeps the same assertion strength: a recording that is rejected, uncertain or replayed still fails the setup.
- `server.closeAllConnections()` runs after `closeAgdfRuntime()`, so long polls have already returned their session result; the order of `client.close()` and `sdkServer.close()` after the HTTP close is unchanged, as is the comment about settling reads.
- No product code, other spec, assertion, case selection or timeout changed. All temporary diagnostic edits and copied spec files were removed before this review.

## Normalized Findings

| finding_id | gap_type | routing_target | gap_status | evidence | required_next_step |
|---|---|---|---|---|---|

No normalized finding for the reviewed diff.

## Out-Of-Scope Observations

- The three `built Cockpit close` cases in `sdk-trace.spec.mjs` close their HTTP server with the same `server.close(resolve)` after `closeAgdfRuntime()`. They did not hang in 16 combined runs, but they are exposed to the same keep-alive wait.
- The PR #84 stack carries its own copy of the case at `sdk-trace.spec.mjs` with the old teardown; it needs the same change when `main` reaches the stack.

## Context Graph Reconciliation

- context_graph_impact: none
- context_graph_refs: none
- context_graph_required_action: none
- context_graph_gate_effect: none
- context_graph_evidence: The change corrects test harness behavior and one stale test expectation and adds no long-lived decision or source of truth.

## Decision

- decision: pass
