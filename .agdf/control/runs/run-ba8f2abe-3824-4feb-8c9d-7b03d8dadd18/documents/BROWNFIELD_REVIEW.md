# Brownfield Review: Fix review findings from PR #89 in revision presentation, approval and companion status

Gate: Brownfield Review
Type: Brownfield Review
Mode: `post_ur_review`
Status: `done`

## Run

- run_id: run-ba8f2abe-3824-4feb-8c9d-7b03d8dadd18
- related_ur: .agdf/control/runs/run-ba8f2abe-3824-4feb-8c9d-7b03d8dadd18/documents/UR.md
- current_gate: Brownfield Review
- reviewer: Claude (agent, code review of PR #89 on 2026-12-22)
- reviewed_at: 2026-12-22

## Objective

Size and route the approved UR: correct nine defects that PR #89 (merge 879fee49) introduced or widened in the delivery, preparation and approval of a revised UR, PRD, SD or TP, in staged material with a byte order mark and in the companion status card.

## UI / UX Impact Routing

- delivery_context: `brownfield`
- ui_ux_impact: `low`
- ui_ux_impact_reason: Existing chat text and an existing card state are corrected. The approval text, the decision, the working modes and the invalidation rules stay as they are. The card shows its existing state for a person's turn for one more case that already carries its own event label. No screen, control or state type is added.
- ux_intent_definition_required: `no`
- ux_intent_definition_result: `not_applicable`

## Existing-System View

| Area | Existing owner or artefact | Evidence | Impact |
|---|---|---|---|
| Product semantics | Approved UR of this Run; exact approval reply in `normalizeInteractionOutcome`; localized hint `decisionCard.chatApprovalHint` in `plugins/agdf/meta/agdf-interaction-locales.json` | The ordinary card uses the hint in `run-presentation-render.js` line 527; the revised version uses a fixed closing question in `presentation-delivery.js` line 115 | `low` |
| Source of truth | Page delivery `createPresentationDelivery` and `candidatePageEnd`; revision text `buildRevisionPresentation`; record store `prepareRunPresentationAdmitted` and `latestCandidatePresentation` | Page positions and `document_digest` refer to stored document bytes; `presentation-delivery-test.js` lines 14 to 34 pin this | `medium` |
| Runtime path | `executeApprovalCommand` in `approval-command.js`, `prepareReplacementApproval` in `revision-approval.js`, `prepareSourceRevision` in `run-revision.js` | Refusals are plain errors with a code or `revisionError` with `revision_reason` and `recovery`; the inner catch flattens both and every file error to `rejected` | `medium` |
| UI / UX | `packages/control-ui/src/mcp/CompanionCard.tsx`, `companionDecision` in `companion-source`, companion events | `reviewOutcome` already recognizes `approval_requested` with `source_revision` for the current revision, but changes the status text only | `low` |
| Persistence / data | Presentation records `<id>.json`, `<id>.document`, `<id>.chat` in the Run folder `presentations` | Format stays unchanged; only the way a record is published and how an unreadable older record is treated changes | `low` |
| Tests / QA | `expanded-source-revision-test.js`, `presentation-delivery-test.js`, `preview-presentation-test.js`, `run-command-revision-test.js`, material tests, `packages/mcp-server/test/expanded-source-revision.test.js`, `packages/control-ui/test/companion-reading.test.tsx` | Fixtures for revised versions, staged material and card events exist; no control UI test covers the two revision events | `medium` |
| Release / operations | Copilot payload baseline and host compatibility fingerprint | Core files ship in the Copilot payload; the uncommitted PR #96 fixes already raised the same baseline | `low` |

## Architecture Impact

- architecture_relevance: `relevant`
- architecture_impact: `low`
- architecture_reason: Delivery, error classification and publication change inside existing Core owners. Module boundaries, tool contracts, command kinds, record formats and journal versions stay unchanged.
- architecture_evidence: Source review of the owners above on main; the affected Core files are identical to merge 879fee49 except for the unrelated PR #96 fixes in four other files.
- architecture_missing_evidence: `none`
- architecture_next_owner_and_action: SD fixes the page rendering rule, the publication and tolerance rule for records, and the split between refusals and temporary errors.

## Reuse And Parallel-Structure Risk

| Finding | Evidence | Risk | Required action |
|---|---|---|---|
| Reuse the localized approval hint | `chatApprovalHint` exists in both locales with a gate placeholder | `none` | Do not add a second approval sentence |
| Reuse the approval summary issue text | `renderApprovalSummaryIssue` already names path, heading and field for the PRD check | `none` | Use it for a revised SD and TP |
| Reuse atomic publication | `atomicWrite` in `owned-file-lock.js` is already imported by `run-presentation.js` | `none` | Do not add another writer |
| Reuse `canonicalRunText` for evaluation | It already owns byte order mark and line ending handling for bound digests | `none` | Keep exact bytes for the stored document |
| trade-off: tolerating unreadable records could hide a used version number | `latestCandidatePresentation` derives version and sequence from all records of the gate | `warn` | SD must state how numbers stay unambiguous; test it |
| trade-off: lines added to a page must not count as document content | Digest and positions bind the stored bytes | `warn` | SD keeps added lines outside the recorded range; test the joined ranges |
| trade-off: a wider retry class could hide a real refusal | Temporary errors and refusals share one catch | `warn` | Classify by existing reason codes, never by message text; add a negative case |

## Mode / Slice Decision

- decision: `structured_slice`
- required_next_gate: `PRD`
- scope_reason: bounded_structured_slice. One coherent outcome (a revised document can be read, decided and prepared reliably) with known owners in Core and the control UI and unchanged interfaces and formats. Rejected alternatives: quick_task, because the change spans several files, needs design decisions on page rendering, record tolerance and error classification and touches visible decision guidance; structured_delivery, because no public contract, format, migration, release plan or cross-host coordination changes.
- evidence: UR sections 3, 4 and 7; this review's Existing-System View; the nine confirmed review findings on merge 879fee49.
- transparency_note: The seven earlier PR #89 findings in run-e4594001 went the compact way because each had one obvious correction. Three findings here need an explicit design choice, so PRD, SD and TP are kept short but not skipped.

## Structured Depth Evidence

- depth_policy_version: `1`
- depth_facts_status: `complete`
- primary_reason_code: bounded_structured_slice
- decisive_full_depth_triggers: none
- rejected_alternative: structured_delivery (no external contract, format, migration, release or cross-host change) and quick_task (several owners and three open design choices)
- missing_or_conflicting_facts: none
- depth_evidence_refs: UR sections 3, 4 and 7; this review's Existing-System View and Architecture Impact

| check_id | result | evidence |
|---|---|---|
| coherent_outcome | `pass` | One outcome with acceptance signals per finding in UR section 5 |
| authority_boundary | `pass` | Approval text, approval authority and invalidation rules stay unchanged; no new trust or permission boundary |
| owner_consumer_coordination | `pass` | Owners are Core control state and the control UI; both ship from this repository in one change |
| full_depth_impacts_absent | `pass` | No architecture boundary, record format, external API, public CLI, release or cross-host change |
| migration_propagation_bounded | `pass` | No migration; existing records stay valid and unchanged; propagation is limited to generated copies, payload baseline and compatibility fingerprint |
| failure_recovery_local | `pass` | Every correction can be reverted alone; failures stay in the delivery, preparation and approval owners |
| independently_acceptable | `pass` | Each finding has its own regression test and no later work is a prerequisite |

## PRD / SD Open Questions

| Question | Required gate | Impact |
|---|---|---|
| What does a page show when it starts or ends inside a code block or table, and how are added lines kept out of the recorded range? | `SD` | `revise` |
| How do version number and sequence stay unambiguous when an older record cannot be read? | `SD` | `revise` |
| Which reason codes are refusals and which errors are temporary? | `SD` | `revise` |
| Which link form resolves to the file on Windows and POSIX after Markdown parsing? | `SD` | `warn` |
| When does the card return to its ordinary state? | `PRD` | `warn` |

## Context Graph Impact

- context_graph_impact: `none`
- context_graph_refs: none (no node for presentation delivery or revised documents in `.agdf/control/CONTEXT_GRAPH.md`; `.agdf/control/SOT_REGISTRY.md` holds only the companion turn activity policy, which stays unchanged)
- context_graph_required_action: `none`
- context_graph_gate_effect: `none`
- context_graph_evidence: Search of both files for presentation, delivery, revision and companion entries.

## Next Permissible Step

- next_allowed_action: Draft the PRD for this structured slice from the approved UR.
- forbidden_until_then: Product code changes, tests and derived-file updates until PRD, SD and TP are approved.

## Quality Outlook

- quality_outlook: Good if every finding gets a regression test that fails on the current code. The main risk is the page rendering, because added lines must never enter the bound document range. The second risk is hiding a used version number behind an unreadable record.
