# Brownfield Review: Fix PR 89 review findings in gate revision approval

Gate: Brownfield Review
Type: Brownfield Review
Mode: `post_ur_review`
Status: `done`

## Run

- run_id: run-e4594001-cdc3-4877-88cd-d7dc1f7a73e3
- related_ur: .agdf/control/runs/run-e4594001-cdc3-4877-88cd-d7dc1f7a73e3/documents/UR.md
- current_gate: Brownfield Review
- reviewer: coding agent (Claude Code), source review of PR 89 head e8d43c84
- reviewed_at: 2026-12-03

## Objective

Size and route the approved UR scope: seven corrections to the gate revision approval path that PR 89 adds, each with a regression test, on the PR 89 branch. Every finding was re-confirmed against the checked-out PR head before routing.

## UI / UX Impact Routing

- delivery_context: `brownfield`
- ui_ux_impact: `low`
- ui_ux_impact_reason: The corrections restore the intended behaviour of existing user-facing results (accepted approval reply form, chat page boundaries, version number in the companion, an explained blocker). They preserve intent, working modes, effective state, activation and recovery semantics and add no new state type or decision.
- ux_intent_definition_required: `no`
- ux_intent_definition_result: `not_applicable`

## Existing-System View

| Area | Existing owner or artefact | Evidence | Impact |
|---|---|---|---|
| Product semantics | Approval reply contract: `normalizeInteractionOutcome` in `packages/core/lib/interaction-presentation.js` trims the reply before comparing with `Approval: <GATE>` | `revision-approval.js:28-31` accepts the trimmed reply, `revision-approval.js:90` stores `digest(command.response)` untrimmed, `run-source-revisions.js:162` requires `digest('Approval: ' + gate)` | `low` |
| Source of truth | Revision archive closure `collectRunRevisionClosure` in `run-revision.js`; schema 5 replacement record in `revision-approval.js`; history check `validateRevisionHistory` in `run-revision-history.js` | `run-revision.js:86-121` adds every presentation envelope of the current revision except candidates to the closure; the candidate binding `previewSourceRevision` folds `archive_digest` into the candidate preview digest; `revision-presentation.js:57` rejects with `revision_preview_stale` when it changes | `medium` |
| Runtime path | Candidate change list `compareRevisionLines` and prerequisite check `candidatePrerequisites` in `run-revision.js`; chat paging in `presentation-delivery.js` | `run-revision.js:303` compares raw text while bindings use `canonicalRunText` (`run-text.js`); `run-revision.js:263` sets `blocked` without reason; `presentation-delivery.js:93-94` cuts at 8192 bytes on a UTF-8 boundary only | `low` |
| UI / UX | Companion and approval results showing `document_version` | `run-presentation.js:130,190` and `approval-command.js:87,135` pass the raw byte digest (`hash(content)` in `run-presentation-render.js:457`) to `documentVersionFields`, whose entries hold canonical digests (`document-version.js`) | `low` |
| Persistence / data | Run-step journal recovery in `run-step-transaction.js` with owned outputs in `run-owned-outputs.js` | `run-owned-outputs.js:29` now keeps a BOM (`ignoreBOM: true`); earlier journals stored `old` without it; `run-step-transaction.js:228` and `recoverOwnedOutputs` compare exact text; `RUN_TRANSACTION_VERSION` stays 7, so formats cannot be told apart by version | `medium` |
| Tests / QA | `packages/core/test/expanded-source-revision-test.js` (candidate flow per gate and phase), `packages/mcp-server/test/revision-command.test.js`, `presentation-delivery-test.js` | The PR test reconstructs the candidate from the change list byte-exactly (BOM and CRLF included) and must follow the canonical comparison | `low` |
| Release / operations | Copilot payload baseline and compatibility evidence chain | Core files ship in the Copilot payload; growth requires a baseline update with rationale | `low` |

## Architecture Impact

- architecture_relevance: `architecture-not-applicable`
- architecture_impact: `none`
- architecture_reason: All seven corrections stay inside the existing Core control-state owners named above. No module boundary, external interface, record schema, journal version, host contract or security boundary changes. Finding 2 keeps the archive contents and only removes current-revision presentation files from the candidate staleness binding; finding 6 widens recovery acceptance to the exact earlier byte form without changing what is written.
- architecture_evidence: `run-revision.js`, `revision-approval.js`, `presentation-delivery.js`, `run-owned-outputs.js`, `run-step-transaction.js`, `run-presentation.js`, `approval-command.js`, `document-version.js` at e8d43c84.
- architecture_missing_evidence: `none`
- architecture_next_owner_and_action: Core control-state maintainers implement the corrections in place; Code Review checks that no record or journal format changes.

## Reuse And Parallel-Structure Risk

| Finding | Evidence | Risk | Required action |
|---|---|---|---|
| Reuse `canonicalRunText` for the change list instead of a new normaliser | `run-text.js` already owns BOM and line-ending canonicalisation used by all bound digests | `none` | Compare canonical text in `previewSourceRevision` |
| Reuse the validated approval formula for `confirmation_digest` | `validateGateApprovalResponse` already accepted the reply; `run-source-revisions.js:162` defines the expected digest | `none` | Store `digest('Approval: ' + gate)` |
| Candidate staleness binding next to the archive digest | `collectRevisionHistory` already returns per-file digests; no second closure walk is needed | `warn` | Derive the candidate binding digest from the same history files, excluding only files contributed solely by current-revision ordinary presentations; keep `archive_digest` and the archive unchanged |
| Legacy BOM tolerance in recovery | One comparison helper in `run-owned-outputs.js` used by both recovery checks | `warn` | Accept a file that differs from a BOM-less `old` only by a leading BOM and leave it untouched; keep exact matching everywhere else |

## Mode / Slice Decision

- decision: `quick_task`
- required_next_gate: `none`
- scope_reason: Compact Delivery: seven narrow corrections of already-intended PR 89 behaviour inside existing Core owners, each provable by a regression test; no new product semantics, no architecture, policy, persistence-format or contract expansion. The same shape was delivered as Compact Delivery for the seven PR 70 review fixes.
- evidence: .agdf/control/runs/run-e4594001-cdc3-4877-88cd-d7dc1f7a73e3/documents/BROWNFIELD_REVIEW.md
- transparency_note: Finding 5 keeps the existing rule that a replacement approval cannot change the Mode/Slice route; the correction adds the reason and the existing recovery (keep the route, or apply the revision through `source_revision.apply`, which resets Brownfield routing in `revisedRun`). Escalate to `structured_slice` if any correction needs a record or journal format change.

## Structured Depth Evidence

- depth_policy_version: `1`
- depth_facts_status: `not_applicable`
- primary_reason_code: none (compact path selected before Structured Depth)
- decisive_full_depth_triggers: none
- rejected_alternative: `structured_slice`, because PRD, SD and TP would restate the review findings without adding a product or design decision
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

- next_allowed_action: Implement the seven corrections with regression tests on the PR 89 branch worktree, run the Core, MCP and companion suites and the payload/compatibility chain, then record Code Review and closeout.
- forbidden_until_then: push, PR update, PR comment, merge or release; record or journal format changes without escalation.

## Quality Outlook

- quality_outlook: High confidence for findings 1, 3, 4, 6 and 7 (local, deterministic tests). Findings 2 and 5 need careful tests through the full candidate flow in `expanded-source-revision-test.js`. Main residual risk: Copilot payload growth and the existing PR test that reconstructs the candidate byte-exactly from the change list.
