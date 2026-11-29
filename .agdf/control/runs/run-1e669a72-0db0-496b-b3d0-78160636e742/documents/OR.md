# OR: Stabilize the Companion reader session notice test

Run: run-1e669a72-0db0-496b-b3d0-78160636e742
Report mode: OR-lite

## Result

Compact Delivery (`quick_task`) of the approved UR is delivered as commit c7bcb321 on PR #84 (`codex/agdf-companion-reader-and-continuation`), merged up into PR #85 (114829d5) and PR #86 (46db2903). In `packages/control-ui/test/companion-reading.test.tsx` the parametrized case "keeps the reading and offers chat reopening for $code at $size px" (three variants) and the case "shows a single recovery notice at the open draft and logs the operation and typed error" now wait with `waitFor` until the reader region shows the expected notice, then run their original assertions unchanged.

On PR #85 the merge kept the branch's own equivalent fix of the neighbouring case (a7e469ef) and took the session case change from c7bcb321.

No product code, other test case, timeout or Vitest configuration changed.

## Evidence

- Approved UR: `.agdf/control/runs/run-1e669a72-0db0-496b-b3d0-78160636e742/documents/UR.md` (sha256:ebe5ab1576483a6049015c2069cfa5c5772bd9e1b6685331f986bfdeb2364024).
- Brownfield Review with Mode/Slice `quick_task`: `documents/BROWNFIELD_REVIEW.md` (sha256:bf5bcb51b55710ff00d439d2f0fe7f0621224180997af13e47805d55a940e90b).
- Code Review `pass` without findings: `documents/CODE_REVIEW.md` (sha256:fdfcd234c2a11ea6f2c314f5a7ed994fcd0ccc6f21bc5f5026ebd907a3df71d4).
- Local: control-ui `npm test` (8 service tests, 35 Vitest files with 443 tests) passes; the file passes 5 of 5 sequential runs and 12 of 12 runs with twelve parallel Vitest processes; `tsc --noEmit` is clean.
- CI: The check `CI / Cockpit UI · Linux22`, which failed on 03a410aa, is green on PR #84 at c7bcb321 (run 46242626620), PR #85 at 114829d5 (run 46242720894) and PR #86 at 46db2903 (run 46242747077); `Cockpit UI · Win22` and `Cockpit UI · Linux24` are green on all three heads as well. PR #85 and PR #86 have all 194 checks green. On PR #84, `MCP · Win22 4of10` failed twice with the known EPERM rename flake in `packages/core/test/cockpit-changes-test.js`, which 08755d1f fixes only on the PR #85 stack, and `MCP · Win22 10of10` is rerunning after a runner `spawnSync` timeout; both are unrelated to this Run.
- Context Graph: no impact (`context_graph_impact: none`, `context_graph_reconciliation: not_applicable`); knowledge persistence `scope_artifact` (this Run's documents).

## Risk

- The CI timing failure could not be reproduced locally; the evidence that the change removes it is the green check "CI / Cockpit UI · Linux22" on the new heads, which a single green run shows only indirectly.
- Other cases in the file still read state synchronously after `visibilitychange`; they stay unchanged and have not failed so far.

## Next Step

Commit this Run folder to PR #84 and merge it up into PR #85 and PR #86. No follow-up is required for this Run.
