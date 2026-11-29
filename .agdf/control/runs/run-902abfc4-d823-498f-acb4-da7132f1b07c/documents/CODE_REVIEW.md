# Code Review

- decision: pass
- run_id: run-902abfc4-d823-498f-acb4-da7132f1b07c
- mode: quick_task (Compact Delivery)
- reviewer: Claude (agent)
- reviewed_at: 2026-11-29

Reviewed diff: working tree on `agdf/pr84-continuation-locks` (base efd3dd26, PR #84): `packages/control-ui/test/companion-reading.test.tsx`, case "keeps the same decision and reading position through an unrelated background snapshot change", 9 insertions, 2 deletions. The same version of the case is to be merged up into PR #85 and PR #86.

## Code Review

- decision: pass
- findings: No defect, regression or security finding. The case now starts the background refresh deterministically and waits for the run switcher with a bounded query; all following assertions are unchanged.
- evidence: Measured cause and verification runs listed below; `tsc --noEmit` is clean.
- missing_evidence: The CI runners were not observed directly; the proof there is green Cockpit UI checks on the new heads of #84, #85 and #86.
- risks: Other cases in the file fire `visibilitychange` right after a `findBy` query and share the same timing gap; one of them failed once locally during the measurements. They stay out of scope and are listed under Out-Of-Scope Observations.
- required_next_step: Record this review, commit on #84, merge up into #85 and #86, then OR-lite after green CI.

## Measured Cause

The run switcher is not slow; in the failing runs the background refresh never started. Temporary trace hooks in `App.tsx` and the test file (removed again) recorded when the freshness effect registers and removes its `visibilitychange` listener and when the test dispatches the event. In a failing whole-file run the trace was: listener added at 6 ms; at 9 ms the app briefly entered `stale`, the effect removed the listener and returned early; at 19 ms the test dispatched `visibilitychange`; only afterwards, still at 19 ms, the effect for the non-stale state ran and added the listener again. The event fell into the gap between the commit that cleared `stale` and the passive effect that re-registers the listener, so no freshness check and no capture read started, and the switcher would only have appeared after the next 5 s interval check. In passing runs the listener was registered 1 ms or more before the dispatch.

Measurements before the change (case unchanged on #84, temporary instrumentation only):

| Run | Result |
|---|---|
| Case alone, `-t` filter, 20 separate processes (10 idle, 10 under eight CPU busy loops) | 20 of 20 passed |
| Case alone, 200 repeats in one process | 201 of 201 passed, switcher present right after the `act` |
| Whole file, 10 idle runs | 1 failure: switcher absent after the `act` and still absent after 4 s, no read after the capture was finished |
| Whole file, 10 runs under twelve CPU busy loops | case passed 10 of 10 (another case failed once) |
| Whole file, 25 and 60 traced runs | case passed 85 of 85; `session_invalid at 1360 px` failed once after 1059 ms |
| Whole file with listener trace | 1 failure with the trace above |

## Change

- After `refresh = true`, the case no longer sends a single `visibilitychange` inside one `act`. It counts the freshness reads of the mocked transport and, inside `waitFor`, sends the signal again while no new freshness read has happened, until one has started. The host signal is idempotent for the app (each dispatch aborts the previous wait and starts one check), and a check that already started is not repeated because the condition is met.
- The switcher query uses `findByRole` instead of `getByRole`, so a further render after the capture settles is tolerated within the default bound; this matches the line 08755d1f had already introduced on #85 and #86.
- Unchanged: the same article element, no reader notice before and after, exactly one source read, the reading position and focus, and the download link.

## Verification

| Run | Command | Result |
|---|---|---|
| Whole file after the change, idle | `npx vitest run test/companion-reading.test.tsx`, 50 runs | 50 of 50 runs with 49 of 49 tests passed |
| Whole file after the change, under twelve CPU busy loops | same, 20 runs | the case passed in 20 of 20 runs; one run failed the neighbouring case `keeps the reading and offers chat reopening for session_expired at 1360 px` after 1083 ms (out of scope, see below) |
| control-ui suite | `npm test` (service tests and all Vitest files) | 8 service tests and 35 Vitest files with 443 tests passed |
| Types | `npx tsc --noEmit -p packages/control-ui` | clean |

## Reviewed Behavior And Error Paths

- If the app is already listening, the first dispatch starts the check and `waitFor` returns at its first evaluation; behavior equals the previous single dispatch.
- If the dispatch falls into the listener gap, the next evaluation (50 ms poll) dispatches again after the effect has re-registered the listener; the freshness read then starts the background capture read, which waits on the still pending capture.
- If the app never starts a check, `waitFor` fails after its default 1 s with the freshness-read assertion, which names the actual missing step instead of a missing switcher.
- `sourceReads(read)` counts only document reads, so the added freshness reads do not affect the single-source-read assertion.
- No product code, other case, timeout or configuration changed. All temporary trace edits in `App.tsx` and the test file were removed before this review.

## Normalized Findings

| finding_id | gap_type | routing_target | gap_status | evidence | required_next_step |
|---|---|---|---|---|---|

No normalized finding for the reviewed diff.

## Out-Of-Scope Observations

- The parametrized case "keeps the reading and offers chat reopening for $code at $size px" fires `visibilitychange` right after a `findBy` query and shares the same listener gap: its `session_invalid` variant failed once in 60 whole-file runs before this change (after 1059 ms) and its `session_expired` variant once in 20 loaded runs after it (after 1083 ms), even with the `waitFor` from run-1e669a72. The same repeated-signal wait would remove it; it needs its own change.
- Product observation, not changed: a `visibilitychange` that arrives between a capture state commit and the effect that re-registers the listener is not observed by the app; in use the 2 s or 5 s freshness interval covers it.

## Context Graph Reconciliation

- context_graph_impact: none
- context_graph_refs: none
- context_graph_required_action: none
- context_graph_gate_effect: none
- context_graph_evidence: The change makes one test case start its refresh deterministically and adds no long-lived decision or source of truth.

## Decision

- decision: pass
