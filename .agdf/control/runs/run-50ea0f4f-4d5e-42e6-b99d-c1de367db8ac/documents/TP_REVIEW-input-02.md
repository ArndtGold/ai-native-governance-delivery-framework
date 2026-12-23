# TP Review: Fix regressions from PR #96 in lock reclaim, archive recovery and Git repository detection

Gate: QA
Type: TP Review
run_id: run-50ea0f4f-4d5e-42e6-b99d-c1de367db8ac
Reviewer: Claude (agent)
reviewed_at: 2026-12-22

This review is renewed for SD version 3 and TP version 2 and replaces the review of 2026-12-21. Both findings that were open then are resolved by new evidence.

## Task Coverage

| task_id | Status | Evidence |
|---|---|---|
| T-001 | fulfilled | `repository-context-reader.js` accepts the reftable stub only with `reftable/`; `task-target-resolution-test.js` real reftable repository and worktree (Git 2.53, not skipped) plus negative stub case pass |
| T-002 | fulfilled | `owned-file-lock.js`: live contention gives the plain retryable `lockError`, robust `readLock`, a record retired by another contender counts as retired, an abandoned guard of any generation is retired; `run-lock-test.js` contention, retirement-race and earlier-generation cases pass and fail on base |
| T-003 | fulfilled | `retireOrphanGuard`; `run-lock-test.js` cases 6 and 9 pass, case 6 fails on base |
| T-004 | fulfilled | witness checkpoints, operation-specific index temp, bounded in-flight rollback; `run-command-revision-test.js` seven in-flight stages, thrown-error case and five negative cases pass; base fails at the first in-flight stage |
| T-005 | fulfilled | optional `identity` and cleanup; `run-lock-test.js` case 10 passes and fails on base |
| T-006 | fulfilled | payload baseline 5012046 bytes with rationale, `payload-budget-test.js` and host compatibility (no drift) pass; every listed suite ran without parallel load; performance comparison and Linux supplement recorded |

## Scenario Coverage

| scenario_id | criterion_id | Result |
|---|---|---|
| SCN-001 | AC-001 | pass |
| SCN-002 | AC-001 | pass |
| SCN-003 | AC-002 | pass |
| SCN-004 | AC-003 | pass |
| SCN-005 | AC-003 | pass |
| SCN-006 | AC-004 | pass |
| SCN-007 | AC-005 | pass |
| SCN-008 | AC-006 | pass |
| SCN-009 | AC-007 | pass: every listed suite passes on Windows, including the complete MCP server suite; the three test files or cases that need symbolic links cannot run on this Windows account and pass on Linux with the same source |
| SCN-010 | AC-002 | pass |
| SCN-011 | AC-002 | pass |
| SCN-012 | AC-007 | pass: median cold p95 2229.5 ms against 2236.7 ms and median warm p95 574.7 ms against 579.9 ms on unchanged main; both inside the fixed bound |

UX Intent Fidelity: not applicable; the approved PRD declares `ui_ux_impact: none` and contains no UX criteria.

## Normalized Findings

| finding_id | gap_type | routing_target | gap_status | evidence | required_next_step |
|---|---|---|---|---|---|
| TPR-001 | evidence_gap | evidence_obligation | resolved | Five alternating rounds of `npm --prefix packages/mcp-server run test:performance` without parallel load: all ten runs exit 0 and the change stays inside the bound of SCN-012 (`evidence/PERFORMANCE-COMPARISON-02.md`). The complete MCP suite afterwards also passes with cold p95 2447 ms and warm p95 758 ms. The earlier failures did not recur; parallel load is the likely cause but was not measured then. TP version 2 states that the absolute limits fail on this machine in general; the new measurement does not support that statement. | none |
| TPR-002 | evidence_gap | evidence_obligation | resolved | On Linux (Ubuntu in WSL 2, Node 22.23.5) with byte-identical source, `test:run-command-flow` passes 81 of 81 without skip, `project-initialization-test.js` 28 of 28 and `test:run-revision` including `history-read-bounds-test.js` 7 of 7 (`evidence/LINUX-SUITES-02.md`). On Windows the same cases still stop with `EPERM` in their fixture setup before they reach product code. | none |

## Decision

- decision: pass

All tasks T-001 to T-006 and all scenarios SCN-001 to SCN-012 are fulfilled with regression proof. macOS and the MCP server suite on Linux were not run; pull-request CI covers them and the TP does not require them locally.
