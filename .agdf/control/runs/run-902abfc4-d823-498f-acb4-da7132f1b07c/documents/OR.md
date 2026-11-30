# OR: Stabilize the Companion run switcher wait after a background snapshot change

Run: run-902abfc4-d823-498f-acb4-da7132f1b07c
Report mode: OR-lite

## Result

Compact Delivery (`quick_task`) of the approved UR is delivered as commit 7c93c210 on PR #84 (`codex/agdf-companion-reader-and-continuation`), merged up into PR #85 (8371fbc7) and PR #86 (30d706ba). The case "keeps the same decision and reading position through an unrelated background snapshot change" in `packages/control-ui/test/companion-reading.test.tsx` now repeats the visibility signal inside `waitFor` until a freshness read has started, and waits for the run switcher with `findByRole`. On #85 the merge conflict with the comment from 08755d1f was resolved to the new version, so all three branches carry the identical case.

Measured cause: the switcher was not slow. Right after the document opened the app was briefly `stale`, its freshness effect had removed the `visibilitychange` listener, and the test dispatched the event before the effect for the fresh state re-registered it. No freshness check ran, so the refresh would only have come with the next 5 s interval.

No product code, other test case, timeout or Vitest configuration changed.

## Evidence

- Approved UR: `.agdf/control/runs/run-902abfc4-d823-498f-acb4-da7132f1b07c/documents/UR.md` (sha256:dd6267e84b16052ace8f26dee72d3c4cdbcef67aee6653f4c375074d40a590f5).
- Brownfield Review with Mode/Slice `quick_task`: `documents/BROWNFIELD_REVIEW.md` (sha256:a600780009e27bbab804b2a5764d3a36bc0c7dd2436d0ecda0a165be353592ea).
- Code Review `pass` without findings, with the measured cause and verification: `documents/CODE_REVIEW.md` (sha256:470ee9fcdfbbba7be33193c2f537a80d84cda96d4df9bdbfb46e1cc4fe689419).
- Local before the change: the case failed in 2 of about 96 whole-file runs and never in 221 isolated runs; a listener trace of one failing run showed the dispatch at 19 ms before the listener was added again. After the change: 70 of 70 whole-file runs passed the case (50 idle, 20 under twelve CPU busy loops), the control-ui suite passed (8 service tests, 35 Vitest files with 443 tests), the merged file passed on #86 (51 of 51), and `tsc --noEmit` is clean.
- CI: PR #84 at 7c93c210, PR #85 at 8371fbc7 and PR #86 at 30d706ba each have all 194 checks green, including the Cockpit UI test jobs on Linux22, Linux24 and Win22.
- Context Graph: no impact (`context_graph_impact: none`, `context_graph_reconciliation: not_applicable`); knowledge persistence `scope_artifact` (this Run's documents).

## Risk

- The parametrized case "keeps the reading and offers chat reopening for $code at $size px" shares the same listener gap; its `session_invalid` and `session_expired` variants each failed once locally after about 1.1 s. It stays unchanged in this run and needs its own change.
- Product observation, not changed: a `visibilitychange` that arrives between a capture state commit and the effect that re-registers the listener is missed by the app; in use the 2 s or 5 s freshness interval covers it.

## Next Step

Commit this Run folder to PR #84 and merge it up into PR #85 and PR #86. Follow-up: apply the same repeated-signal wait to the parametrized `$code at $size px` case.
