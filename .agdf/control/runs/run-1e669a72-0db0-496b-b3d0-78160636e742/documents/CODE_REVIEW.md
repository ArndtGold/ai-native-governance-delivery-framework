# Code Review

- decision: pass
- run_id: run-1e669a72-0db0-496b-b3d0-78160636e742
- mode: quick_task (Compact Delivery)
- reviewer: Claude (agent)
- reviewed_at: 2026-11-29

Reviewed diff: commit c7bcb321 on `agdf/pr84-continuation-locks` (base 03a410aa, PR #84): `packages/control-ui/test/companion-reading.test.tsx`, 6 insertions, 1 deletion.

## Code Review

- decision: pass
- findings: No defect, regression or security finding. Both cases now wait with the already imported `waitFor` until the reader region shows the expected notice, then run their original synchronous assertions unchanged.
- evidence: control-ui `npm test` (8 service tests, 35 Vitest files with 443 tests) passes; `companion-reading.test.tsx` passes 5 of 5 sequential runs and 12 of 12 runs with twelve parallel Vitest processes; `tsc --noEmit` is clean.
- missing_evidence: The CI timing failure could not be reproduced locally: a temporary copy of the old file also passed 12 of 12 runs under the same parallel load. Whether the change removes the failure is shown only by a green "CI / Cockpit UI · Linux22" check on the new heads of PR #84, #85 and #86.
- risks: Other cases in the file still read state synchronously after `visibilitychange`; they stay out of scope and have not failed so far.
- required_next_step: Record this review, push to PR #84, merge up into #85 and #86, then OR-lite after green CI.

## Reviewed Behavior And Error Paths

- "keeps the reading and offers chat reopening for $code at $size px" (three variants): the wait queries the region `Entwurf lesen` inside the callback, so a re-rendered region cannot leave a stale reference; the expected text is computed once and used for the wait and the following exact `toBe` assertion. The absence of a button, the unchanged document element, the missing download link and all later steps are unchanged.
- "shows a single recovery notice at the open draft and logs the operation and typed error": the wait checks that the first notice contains "Aktueller Stand nicht bestätigt."; the following assertions still require exactly one notice and its text, so a second notice appearing before the check still fails the case. The log assertion runs after the wait, when the failed snapshot read has already been logged.
- Neither case uses fake timers (only the cases at lines 72, 596, 709 and 789 do, and `afterEach` restores real timers), so `waitFor` polls with real time and its default 1 s timeout.
- No product code, other case, timeout or configuration changed.

## Normalized Findings

| finding_id | gap_type | routing_target | gap_status | evidence | required_next_step |
|---|---|---|---|---|---|

No normalized finding for the reviewed diff.

## Context Graph Reconciliation

- context_graph_impact: none
- context_graph_refs: none
- context_graph_required_action: none
- context_graph_gate_effect: none
- context_graph_evidence: The change makes two test cases wait for asynchronous UI updates and adds no long-lived decision or source of truth.

## Decision

- decision: pass
