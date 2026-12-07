# Brownfield Review: Concurrent requests in the Companion journal

Gate: Brownfield Review
Type: Brownfield Review
Mode: post_ur_review
Status: done

## Run

- run_id: run-212da23d-c020-4d89-bbc3-f069f78997e9
- related_ur: .agdf/control/runs/run-212da23d-c020-4d89-bbc3-f069f78997e9/documents/UR.md
- current_gate: Brownfield Review
- reviewer: Codex
- reviewed_at: 2026-12-06

## Objective

Preserve one notification per distinct operation during transient filesystem contention on Windows and one notification for repetitions of the same operation. Publish and verify the fix on PR #89.

## UI / UX Impact Routing

- delivery_context: brownfield
- ui_ux_impact: none
- ui_ux_impact_reason: The existing approval_requested event, wording, layout and behavior are already specified. A failed observer intermittently omits the event.
- ux_intent_definition_required: no
- ux_intent_definition_result: not_applicable

## Existing-System View

The runtime calls createCompanionJournal.observe in packages/core/lib/companion/journal.js. It first reserves the operation identity under the approval-requests.json lock and then appends to events.jsonl under the same bounded-wait policy. Each independent writer must take both locks. Both fail silently and cannot change the gate decision. The owner for atomic replacement and lock acquisition is packages/core/lib/owned-file-lock.js. Its wait explicitly distinguishes retryable acquisition from errors after work starts. The Windows replacement helper in packages/core/lib/fs-swap.js can itself spend 500 ms retrying a rename, already longer than the journal's 250 ms budget. The reported failure in hosted run 47629874634 matches the local 650 ms delayed-write probe at commit 4a385140, with observer results true/false and one persisted event. The hosted runner did not report its underlying filesystem error.

## Architecture Impact

- architecture_relevance: architecture-not-applicable
- architecture_impact: none
- architecture_reason: The local journal alone owns this wait policy. The lock order, journal format, data lifetime, duplicate key, gate authority and producer interfaces stay intact.
- architecture_evidence: packages/core/lib/companion/journal.js, packages/core/lib/owned-file-lock.js, packages/mcp-server/test/companion-journal.test.js
- architecture_missing_evidence: none
- architecture_next_owner_and_action: Adjust the journal's bounded acquisition policy and exercise its public observer with distinct and identical operations.

## Reuse And Parallel-Structure Risk

Reuse the existing retry and owner checks. Never replay a failed append or relax duplicate assertions. The deterministic regression must place a real contender behind a deliberately slow owner. Re-run existing journal and lock tests, refresh required compatibility evidence and verify the hosted Windows job and full workflow.

## Mode / Slice Decision

- decision: quick_task
- required_next_gate: none
- scope_reason: A narrow correctness correction to one local acquisition budget with one existing implementation owner. The approved UR and the existing assertions fully define the observable behavior.
- evidence: The real observer fails with a 650 ms write, whereas the existing lock primitive supports a bounded per-caller wait and rejects unknown locks. No format, migration, gate, permission, public API or deployment decision follows.
- transparency_note: Compact Delivery with actual test evidence, Code Review and closeout. The test, generated compatibility evidence and any actual package-size delta are subordinate to the correction. Reassess the route if it requires a different locking protocol.

## Structured Depth Evidence

- depth_policy_version: 1
- depth_facts_status: not_applicable
- primary_reason_code: not_applicable
- decisive_full_depth_triggers: none
- rejected_alternative: A new coordination protocol would be premature on current evidence.
- missing_or_conflicting_facts: none for routing
- depth_evidence_refs: approved UR, failing Windows job, delayed-write reproduction

## PRD / SD Open Questions

None. Hosted Windows confirmation belongs to execution verification.

## Context Graph Impact

- context_graph_impact: none
- context_graph_refs: none
- context_graph_required_action: none
- context_graph_gate_effect: none
- context_graph_evidence: Existing Companion journal, event and lock owners retain their responsibilities.

## Next Permissible Step

- next_allowed_action: Implement the bounded fix, run targeted regressions, review the actual diff and follow the existing PR through CI.
- forbidden_until_then: No change to approval authority or journal persistence format.

## Quality Outlook

Observe one event per independent request and one per repeated operation under contention. Require the corrected Windows job and complete CI on the pushed SHA for the final verdict.