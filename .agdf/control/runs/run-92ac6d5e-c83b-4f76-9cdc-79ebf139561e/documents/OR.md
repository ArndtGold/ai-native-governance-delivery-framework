# OR: Fix the remaining control-ui browser spec failures on Windows

Run: run-92ac6d5e-c83b-4f76-9cdc-79ebf139561e
Report mode: OR-lite

## Result

Compact Delivery (`quick_task`) of the approved UR is delivered as commit 1a56955c on `agdf/browser-spec-remaining-failures`, opened as PR #88 against `agdf/browser-fixture-windows-paths` (stacked on PR #87). Three Playwright test files under `packages/control-ui/test/browser/` change:

1. `decision-close-integration.spec.mjs`: the generated ES module imports its three dependencies through `pathToFileURL(join(rel)).href` instead of raw absolute paths, which Node on Windows rejects with `ERR_UNSUPPORTED_ESM_URL_SCHEME`.
2. `preview-review.spec.mjs`: the setup expects the typed `artefact.record` outcome `accepted`, as the Core tests for the same fixture call do; `recorded` is not a valid outcome. Its 736, 360 and 320 px cases now run and pass.
3. `sdk-trace.spec.mjs`: the negative-read case ends the remaining page connections with `server.closeAllConnections()` after `closeAgdfRuntime()`. `server.close()` only drops connections that are idle at that instant, so a browser keep-alive socket held the case until its 60 s timeout.

No product code, other spec, assertion, case selection or timeout changed.

## Evidence

- Approved UR: `.agdf/control/runs/run-92ac6d5e-c83b-4f76-9cdc-79ebf139561e/documents/UR.md` (sha256:cb5246bf2e17a3606ee3f6ba53461d06b1e6b066757d6e45f67f4fff36610fb5).
- Brownfield Review with Mode/Slice `quick_task`: `documents/BROWNFIELD_REVIEW.md` (sha256:2bfb73a0484a7f52904a91587a867342a3f8c84d36cfa24088970fe1a6d5acee).
- Code Review `pass` without findings, with causes and the verification table: `documents/CODE_REVIEW.md` (sha256:07faf5ed4543afa4c34c8a4ad1ae9847f1a2c9c940b35e2757fea0db1ed83cf8).
- Windows 11, the five specs `decision-card`, `decision-close-integration`, `mcp-errors`, `preview-review` and `sdk-trace` together: before, 32 or 33 passed, 2 or 3 failed and 2 did not run, with the sdk-trace case hanging in 2 of 5 runs; with import and expectation fixed but the old teardown, that case still hung in 2 of 6 runs; with all three fixes, 37 of 37 passed in each of 5 runs. Timestamps in the hanging runs located the wait in `server.close()` with all tool requests finished.
- CI: PR #88 at 1a56955c has all 191 checks green. The browser specs themselves are not part of CI.
- Context Graph: no impact (`context_graph_impact: none`, `context_graph_reconciliation: not_applicable`); knowledge persistence `scope_artifact` (this Run's documents).

## Risk

- The three `built Cockpit close` cases in `sdk-trace.spec.mjs` use the same HTTP teardown without `closeAllConnections()`; they did not hang in 16 combined runs and stay unchanged.
- The PR #84 stack carries its own copy of the negative-read case with the old teardown; it needs the same change when `main` reaches the stack.
- The specs were not run on Linux or macOS; equivalence there rests on `pathToFileURL` and `closeAllConnections()` semantics.

## Next Step

Commit this Run folder to PR #88. Follow-ups for the owner: decide on the Linux `ui-browser` CI stage recommended in PR #87, which can now start green, and carry the teardown change to the PR #84 stack when `main` reaches it.
