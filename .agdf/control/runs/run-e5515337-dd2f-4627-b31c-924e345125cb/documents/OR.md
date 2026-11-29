# OR: Make the control-ui browser fixtures run on Windows

Run: run-e5515337-dd2f-4627-b31c-924e345125cb
Report mode: OR-lite

## Result

Compact Delivery (`quick_task`) of the approved UR is delivered on two bases:

1. PR #87 (`agdf/browser-fixture-windows-paths`, base `main`), commit 3103dfda: the five specs `decision-card`, `decision-close-integration`, `mcp-errors`, `preview-review` and `sdk-trace` under `packages/control-ui/test/browser/` derive their 14 file paths with `fileURLToPath(new URL(rel, import.meta.url))` instead of `new URL(rel, import.meta.url).pathname`.
2. PR #84 (`codex/agdf-companion-reader-and-continuation`), commit 03a410aa: the same fix in `companion-continuation-fixture.mjs`, merged up into PR #85 (69b91048) and PR #86 (163d7234).

No test logic, assertion, case or timeout changed. The PR #87 text contains the per-spec Windows results, the remaining failures and the recommendation for browser cases in CI; no CI file changed.

## Evidence

- Approved UR: `.agdf/control/runs/run-e5515337-dd2f-4627-b31c-924e345125cb/documents/UR.md` (sha256:397d36249c341e435ab46db03108292a1f5f71b5e5d661a42ba5c060a576b1e0).
- Brownfield Review with Mode/Slice `quick_task`: `documents/BROWNFIELD_REVIEW.md` (sha256:d6f012536f487d3869f61fc52536b5dda9a68fa12fa7cbb1ec033dc29ea8c9e5).
- Code Review `pass` without findings, with the verification table: `documents/CODE_REVIEW.md` (sha256:ecfcde503482f77558725e60549b99e3c71987789db9aad1e175db81d86adb85).
- Windows 11, five affected specs: before (`main` 6e166cab) 0 passed, 12 failed, 25 did not run, all failures from path derivation; after (3103dfda) 32 passed, 3 failed, 2 did not run, no path error. PR #84 with 03a410aa: 25 of 25 Companion continuation cases pass.
- CI: PR #87 at 3103dfda has all 191 checks green (run 46240139364, second attempt after the known Windows EPERM rename flake in `packages/core/test/cockpit-changes-test.js`). PR #85 at 114829d5 and PR #86 at 46db2903, which contain 03a410aa, have all 194 checks green. PR #84 at c7bcb321 has 192 checks green, including all three Cockpit UI checks; `MCP · Win22 4of10` failed twice with the same EPERM rename flake, which 08755d1f fixes only on the PR #85 stack, and `MCP · Win22 10of10` is still rerunning after a runner `spawnSync` timeout. Both are unrelated to this Run. The browser specs themselves are not part of CI.
- Context Graph: no impact (`context_graph_impact: none`, `context_graph_reconciliation: not_applicable`); knowledge persistence `scope_artifact` (this Run's documents).

## Risk

- Three failures in the affected specs remain, with other causes: `decision-close-integration.spec.mjs:88` imports raw absolute paths in a generated ESM module (Windows only); `preview-review.spec.mjs:46` has a stale `recorded` expectation (platform independent) and blocks its 360 px and 320 px cases; `sdk-trace.spec.mjs:945` timed out only inside the combined run.
- The browser specs were not run on Linux or macOS; equivalence there rests on `fileURLToPath` semantics.
- The browser specs remain outside CI until the owner decides on the recommendation in PR #87.

## Next Step

Commit this Run folder to PR #87. Follow-ups for the owner: fix the three remaining failures, then decide on a Linux `ui-browser` CI stage as recommended in PR #87.
