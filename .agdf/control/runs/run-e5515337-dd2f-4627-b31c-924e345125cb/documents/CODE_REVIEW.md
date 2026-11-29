# Code Review

- decision: pass
- run_id: run-e5515337-dd2f-4627-b31c-924e345125cb
- mode: quick_task (Compact Delivery)
- reviewer: Claude (agent)
- reviewed_at: 2026-11-29

Reviewed diff: commit 3103dfda on `agdf/browser-fixture-windows-paths` (base `main` 6e166cab: `packages/control-ui/test/browser/{decision-card,decision-close-integration,mcp-errors,preview-review,sdk-trace}.spec.mjs`, 19 insertions, 15 deletions) and commit 03a410aa on `agdf/pr84-continuation-locks` (base b9de9c47, PR #84: `packages/control-ui/test/browser/companion-continuation-fixture.mjs`, 2 lines).

## Code Review

- decision: pass
- findings: No defect, regression or security finding. Every change is the same mechanical replacement of `new URL(rel, import.meta.url).pathname` by `fileURLToPath(new URL(rel, import.meta.url))`, where `rel` is the unchanged relative string literal, plus the `node:url` import.
- evidence: Windows 11 runs listed under Verification; search for `import.meta.url).pathname` under `packages/control-ui/test/browser/` finds nothing on either branch after the change.
- missing_evidence: The browser specs were not run on Linux or macOS (Playwright is not part of CI). Equivalence there rests on `fileURLToPath` semantics: for a POSIX file URL it returns the same path as `.pathname`, except that percent-encoded characters are decoded (`/home/a%20b/x.ts` becomes `/home/a b/x.ts`), which is the correct file path.
- risks: none for the changed lines. Three remaining failures in the affected specs have other causes and are listed under Out-Of-Scope Observations.
- required_next_step: Record this review, then continue delivery to OR-lite closeout.

## Verification

| Run | Command | Result |
|---|---|---|
| Baseline on `main` 6e166cab (after `npm run build:prepare` and `build:mcp`) | `npx playwright test` with the five affected specs | 37 tests: 0 passed, 12 failed, 25 did not run; 9 failures `UNRESOLVED_ENTRY` in the Vite host build, 3 failures `ENOENT ... lstat 'C:\C:\...\dist\npm\agdf-mcp-server'` |
| After commit 3103dfda | same command | 32 passed, 3 failed, 2 did not run (3.3 minutes); no `UNRESOLVED_ENTRY` and no `C:\C:\` path left |
| After commit 3103dfda, single case | `npx playwright test test/browser/sdk-trace.spec.mjs:945` | 1 passed (8.5 s); the case timed out only inside the combined run |
| After commit 03a410aa on PR #84 (after `build:prepare` and `build:mcp` on that branch) | `npx playwright test test/browser/sdk-trace.spec.mjs --grep "SCN-0"` | 25 of 25 Companion continuation cases pass (3.6 minutes) |
| CI scope | `packages/control-ui/vitest.config.mjs` includes only `test/*.test.tsx` | the changed files are not loaded by any CI stage |

## Reviewed Behavior And Error Paths

- Vite library entries (`decision-host.ts`, `decision-core-host.ts`, `preview-host.tsx`, `sdk-trace-host.ts`) now receive a native absolute path on every platform; on POSIX the value is unchanged apart from percent decoding.
- `decision-close-integration.spec.mjs` passes `dispatcherSourceRoot` and `candidateServerRoot` to `createOwnedRuntimeFixture`; with native paths the fixture resolves `dist/npm/create-agdf` and `dist/npm/agdf-mcp-server` instead of `C:\C:\...`. The trailing-slash variant at the third call keeps a trailing separator, as before; both cases that use it pass.
- `sdk-trace.spec.mjs` and the PR #84 fixture already imported `pathToFileURL` from `node:url`; the import now lists both names, so no duplicate import exists.
- The Companion fixture hashes its own source as part of the asset cache key; the changed file only changes that key.
- No test logic, assertion, case selection or timeout changed; HTTP URL `.pathname` uses in the specs are untouched.

## Normalized Findings

| finding_id | gap_type | routing_target | gap_status | evidence | required_next_step |
|---|---|---|---|---|---|

No normalized finding for the reviewed diff.

## Out-Of-Scope Observations

These failures exist in the affected specs after the fix. They are not caused by the `.pathname` derivation and stay outside this run's approved scope; they are reported as follow-ups.

- `decision-close-integration.spec.mjs:88` fails on Windows with `ERR_UNSUPPORTED_ESM_URL_SCHEME`: the spec writes a generated module that imports `join(fixture.serverRoot, 'src/main.js')` and `src/cockpit-resource.js` as raw absolute paths (around line 107); Windows requires `pathToFileURL(...).href` there.
- `preview-review.spec.mjs:46` (736 px) fails in its setup with `expected "recorded", received "accepted"` for `fixture.f.record(true).value.outcome`, so the 360 px and 320 px cases did not run. The expectation does not depend on the platform and looks stale.
- `sdk-trace.spec.mjs:945` timed out after 60 s inside the combined run of the five specs but passes alone in 8.5 s; the order-dependent cause is unknown.

## Context Graph Reconciliation

- context_graph_impact: none
- context_graph_refs: none
- context_graph_required_action: none
- context_graph_gate_effect: none
- context_graph_evidence: The change corrects test harness path handling and adds no long-lived decision or source of truth.

## Decision

- decision: pass
