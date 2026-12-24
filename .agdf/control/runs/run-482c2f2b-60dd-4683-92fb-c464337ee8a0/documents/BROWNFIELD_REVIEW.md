# Brownfield Review: Fix Windows document links in review cards and show a waiting revision in the Claude companion

Gate: Brownfield Review
Type: Brownfield Review
Mode: `post_ur_review`
Status: `done`

## Run

- run_id: run-482c2f2b-60dd-4683-92fb-c464337ee8a0
- related_ur: .agdf/control/runs/run-482c2f2b-60dd-4683-92fb-c464337ee8a0/documents/UR.md
- current_gate: Brownfield Review
- reviewer: Claude (agent), source review of the working tree on main at 20e29bb4
- reviewed_at: 2026-12-23

## Objective

Size and route the approved UR: two display corrections that the PR #89 fixes in run-ba8f2abe-3824-4feb-8c9d-7b03d8dadd18 left out, the document links of the review card on Windows and the waiting revised version in the Claude companion.

## UI / UX Impact Routing

- delivery_context: `brownfield`
- ui_ux_impact: `low`
- ui_ux_impact_reason: The companion shows its existing state for a person's approval in one more case and uses only existing localized texts. The link target changes its spelling, not its label or place. No screen, control, state type or decision is added.
- ux_intent_definition_required: `no`
- ux_intent_definition_result: `not_applicable`

## Existing-System View

| Area | Existing owner or artefact | Evidence | Impact |
|---|---|---|---|
| Product semantics | Approved UR of this Run; the exact reply `Approval: GATE` of the presented gate | The Codex card already derives the waiting revision in `packages/control-ui/src/mcp/CompanionCard.tsx` (`revisionWaiting`) | `low` |
| Source of truth | Link target rule `markdownFilePath` in `packages/core/lib/control-state/presentation-markdown.js` | Used by both preview links; a search over Core, CLI, MCP server and host templates finds only two further links with a raw absolute path, `run-presentation-render.js` lines 487 and 499 | `low` |
| Runtime path | `snapshotFromRunView` in `plugins/agdf/host-templates/claude/companion/run-state.mjs` | One read carries the Runs and the root's newest 32 journal events; the events are read before the Runs, so a decision in between changes `revision_id` | `low` |
| UI / UX | `turnOf` and `buildPanelView` in `view.mjs`, `observedRun` and `statusText` in `notice.mjs` | Both derive from the figure of the same Run entry, so one correction at the snapshot reaches pane, terminal and status line | `low` |
| Persistence / data | none | Event and Run formats stay unchanged; `approval_requested` already carries `source_revision`, `revision_id` and `document_version` | `none` |
| Tests / QA | `packages/cli/scripts/claude-companion-test.js`, `claude-companion-adapter-test.js`, `packages/core/test/preview-presentation-test.js`, `packages/control-ui/test/presentation-markdown.test.tsx` | Fixtures for events, activity and link targets exist | `low` |
| Release / operations | Copilot payload baseline and host compatibility evidence | Core and host template files ship in the package; growth needs a baseline rationale | `low` |

## Architecture Impact

- architecture_relevance: `architecture-not-applicable`
- architecture_impact: `none`
- architecture_reason: Both corrections stay inside existing owners. No module boundary, interface, record, event or journal format changes.
- architecture_evidence: Source review of the files above in the working tree.
- architecture_missing_evidence: `none`
- architecture_next_owner_and_action: Code Review confirms that no format and no localized text changed.

## Reuse And Parallel-Structure Risk

| Finding | Evidence | Risk | Required action |
|---|---|---|---|
| Reuse `markdownFilePath` | It already covers Windows, network share and POSIX paths and is tested with a real Markdown parser | `none` | Do not add a second path rule |
| Reuse the existing approval state of the companion | `turnOf` already words an approval with the exact reply | `none` | Give the Run entry the waiting state once; do not repeat the condition in view and status line |
| Use the event history of the read, not the pane's event list | The adapter clears the pane's list at every main-loop turn, the history stays | `warn` | Derive from `snapshot.events`; test a running turn |
| Same condition in two companions | The Codex card and the Claude companion share no module at this point | `warn` | Keep the rule identical: newest event of the Run, same revision; test every way out of the state |

## Mode / Slice Decision

- decision: `quick_task`
- required_next_gate: `none`
- scope_reason: Compact Delivery: two narrow display corrections with known owners and an existing model for each. No new product semantics beyond the approved UR and no architecture, policy, persistence or contract change. Each is provable by a regression test.
- evidence: .agdf/control/runs/run-482c2f2b-60dd-4683-92fb-c464337ee8a0/documents/BROWNFIELD_REVIEW.md
- transparency_note: Escalate to `structured_slice` if the companion needs a new event field, a new localized text or a change in the run view.

## Structured Depth Evidence

- depth_policy_version: `1`
- depth_facts_status: `not_applicable`
- primary_reason_code: none (compact path selected before Structured Depth)
- decisive_full_depth_triggers: none
- rejected_alternative: `structured_slice`, because PRD, SD and TP would restate the approved UR without adding a product or design decision
- missing_or_conflicting_facts: none
- depth_evidence_refs: this review

| check_id | result | evidence |
|---|---|---|
| coherent_outcome | `not_applicable` | compact path |
| authority_boundary | `not_applicable` | compact path |
| owner_consumer_coordination | `not_applicable` | compact path |
| full_depth_impacts_absent | `not_applicable` | compact path |
| migration_propagation_bounded | `not_applicable` | compact path |
| failure_recovery_local | `not_applicable` | compact path |
| independently_acceptable | `not_applicable` | compact path |

## PRD / SD Open Questions

| Question | Required gate | Impact |
|---|---|---|
| none | `none` | `warn` |

## Context Graph Impact

- context_graph_impact: `none`
- context_graph_refs: none
- context_graph_required_action: `none`
- context_graph_gate_effect: `none`
- context_graph_evidence: The corrections change no owner, source-of-truth node or relationship.

## Next Permissible Step

- next_allowed_action: Implement both corrections with regression tests, update the payload baseline and the compatibility evidence, run the affected suites, then record Code Review and closeout.
- forbidden_until_then: Commit, push, pull request, version bump and release; changes to event, record or journal formats without escalation.

## Quality Outlook

- quality_outlook: High confidence. Both corrections are small and have a proven model. The main risk is that the companion keeps showing a decision that is no longer due, so every way out of the waiting state gets its own test case.
