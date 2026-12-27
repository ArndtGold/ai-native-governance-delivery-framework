# OR: Windows revision CI scheduling

Gate: OR
Type: Orchestration Report
Report mode: OR-lite
Status: done
Run: run-7f173392-7182-45e0-9fbf-179f2933f519

## Result

Compact Delivery completed locally after approval of [the user requirement](UR.md), [Brownfield Review](BROWNFIELD_REVIEW.md) and [Code Review](CODE_REVIEW.md). No additional gate approval is outstanding for this local path. The correction distributes the four numbered Windows revision groups across seven jobs, updates completed duration observations and leaves all time limits, product code, npm tests and release versions intact. The change includes a regression test for duplicate execution and guidance on confirming the split.

## Evidence

At a04d4a26 with the four-path patch `d51e1ce73509f5630e1992b29bba64a61dfb62d4e3a1d4a529bb79da319cc011`, the planned Windows costs including 50% headroom are 352, 347, 341, 355, 239, 341 and 171 seconds. The build and all 31 verification tests passed on macOS with Node 22.22.3. The actual unfiltered 33 cases matched the 10 and 23 selected executions with zero missing, skipped or repeated cases. An earlier implementation had 10 duplicates. Independent checks reproduced the overload and duplication, verified the corrected selectors with instrumented cases and confirmed error propagation. The review records the separate agent's limits and references.

The other 188 CLI jobs and all 102 MCP jobs preserve the baseline execution plans. The GitHub Windows result remains outstanding at this local closeout.

## Risk

Additional runners repeat setup. Variable timings, future name changes and a stalled checkout can still affect delivery. Inspect live job results before accepting a merge. The workflow retains its existing eight-minute execution limit and ten-minute job limit. No retry or release fallback was introduced.

- context_graph_impact: none
- context_graph_reconciliation: not_applicable
- memory_target: scope_artifact
- memory_reason: Local workload evidence belongs to the scheduler and this review. Existing verification policy and ownership remain unchanged.
- memory_refs: scripts/ci-duration-baseline.json, scripts/ci-plan-test.mjs, docs/development/verification.md, CODE_REVIEW.md

## Next Step

Use the separately authorized CI pull request against main to check all seven Windows revision jobs on the reviewed candidate. Merge and release remain separate maintainer decisions.
