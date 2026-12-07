# Brownfield Review: Codex installation diagnostics and Companion review

Gate: Brownfield Review
Type: Brownfield Review
Mode: post_ur_review
Status: done

## Run

- run_id: run-7a17e31e-b20c-477c-b4b0-889b49544af1
- related_ur: documents/UR.md
- current_gate: Brownfield Review
- reviewer: Codex
- reviewed_at: 2026-12-01

## Objective

Assess the approved UR, including the native hook check, Companion review and one human decision on an exact revised UR, PRD, SD or TP. Correlate that decision with the version and outcome shown in the Companion and chat.

## UI / UX Impact Routing

- delivery_context: brownfield
- ui_ux_impact: high
- ui_ux_impact_reason: An explicit chat decision can supersede an approved source and affect downstream work. The proposed change spans the approval conversation, status and history, at four gates.
- ux_intent_definition_required: yes
- ux_intent_definition_result: blocked (pending the routed UX analysis)

## Existing-System View

| Area | Existing owner and evidence | Impact |
|---|---|---|
| Product semantics | The approved UR adds a version-specific decision with downstream consequences at four gates, plus current status and event history. | medium |
| Source of truth | Native Codex hooks/list, Core presentation delivery, document registration and the existing Companion event stream. | medium |
| Runtime path | packages/cli/lib/runtime-check-consent/codex-hooks.js filters all AGDF session starts and requires exactly one. The installed Codex CLI reported two such trusted hooks. packages/cli/lib/host-adapters/codex/runtime-check.js already distinguishes disabled, trusted, review-required and unknown. | medium |
| UI / UX | CompanionCard.tsx owns instructions and events. CompanionContinuationAction.tsx starts a deliberate chat request. useCompanionReader.ts and CompanionWorkspace.tsx already retain the old content and offer a deliberate switch. | medium |
| Persistence | packages/core/lib/control-state/presentation-delivery.js selects a delivery route per connection; event history currently exposes a gate and request, not the current chat presentation identity. Formal revision receipts and archives bind affected sources. No event kind for a revised source is declared in companion/events.js, and normal draft writes map to document_recorded. | high |
| Verification | packages/cli/scripts/codex-hook-observation-test.js and packages/control-ui/test/companion-{reading,continuation}.test.tsx cover existing states; native CLI and actual browser layout evidence complement fixtures. | medium |
| Release | Use the existing Codex plugin and Cockpit build. A change to global installation or host permissions is outside scope. | low |

## Architecture Impact

- architecture_relevance: relevant
- architecture_impact: high
- architecture_reason: Native hook identity feeds public CLI output. The Cockpit and the regular MCP server have distinct instances, so a displayed draft alone cannot attest an exact chat handoff.
- architecture_evidence: packages/core/lib/control-state/presentation-delivery.js; packages/core/lib/control-inspect/cockpit.js; packages/core/lib/companion/events.js; packages/control-ui/src/companion-source.ts.
- architecture_missing_evidence: SD must trace the delivery evidence and stable document-version identity across both surfaces, the host mechanism for displaying a chat activity, and safe application of the exact approved proposal after retries or concurrent edits.
- architecture_next_owner_and_action: Use Core's presentation, source-revision and approval owners for authoritative state. Preserve the existing chat fallback on uncertain delivery. Reuse the host's supported activity interface and acknowledge its display capabilities.

## Reuse And Parallel-Structure Risk

| Finding | Evidence | Risk | Required action |
|---|---|---|---|
| problem: valid native pair classified as unavailable | codex-hooks.js and the installed host response | revise | Select the actual runtime check, preserve the native trust and permission projection and older valid single-hook results. |
| unresolved: decision material alone does not establish delivery in the relevant chat | cockpit.js, presentation-delivery.js and companion/events.js | warn | Derive the UI signal from matching existing ownership. Keep the deliberate chat shortcut on uncertainty. |
| problem: reopening and approving are separate user decisions | run-revision.js and run-source-revisions.js bind a technical confirmation to an exact preview, apply the change and require a fresh approval | revise | Preserve exact source/impact checks and archives behind one deliberate approval. Test stale proposals, parallel edits, retries and recovery without double effects. |
| problem: initial and revised documents have the same generic event | packages/core/lib/companion/events.js labels draft writes document_recorded and the Companion consumes localized events | revise | Project an authoritative document version and outcome across the history, current state and host activity. Older events may lack version evidence. |
| Reader and event coverage is partial | useCompanionReader.ts, CompanionCard.tsx and mcp/style.css | warn | Extend their renderers and tests. Retain the reader's captured content, scroll and focus. Reuse original event text for disclosure. |

## Mode / Slice Decision

- decision: structured_delivery
- required_next_gate: PRD
- scope_reason: external_contract_depth. This scope corrects the verification value returned by the public CLI for real host metadata and defines when Codex offers a chat action across presentation and Cockpit surfaces. The revision changes approval, persistence and recovery at four source gates as well as chat and Companion display.
- evidence: See Structured Depth Evidence and the approved UR acceptance signals.
- transparency_note: Compact and verified-change routes do not cover the public CLI and cross-surface behavior. Keep the PRD, SD, TP and validation focused on the affected Codex contracts.

## Structured Depth Evidence

- depth_policy_version: 1
- depth_facts_status: complete
- primary_reason_code: external_contract_depth
- decisive_full_depth_triggers: external or public contract
- rejected_alternative: structured_slice would omit the native consumer behavior or the chat/Companion correlation contract if treated as a UI-only correction.
- missing_or_conflicting_facts: none decisive for routing. The source of a safe delivery projection is an SD question.
- depth_evidence_refs: packages/cli/lib/runtime-check-consent/codex-hooks.js; packages/cli/lib/host-adapters/codex/runtime-check.js; packages/core/lib/control-state/presentation-delivery.js; packages/core/lib/control-inspect/cockpit.js; packages/control-ui/src/useCompanionReader.ts.

| check_id | result | evidence |
|---|---|---|
| coherent_outcome | pass | Approved UR has explicit acceptance signals for diagnosing and reviewing a Codex Run. |
| authority_boundary | fail | Codex owns hook trust. One deliberate human decision on an exact proposal now needs agreement across source revision, gate approval and archive owners. |
| owner_consumer_coordination | fail | The CLI, Core, Companion and Codex chat consume different parts of the trust, version or decision evidence. |
| full_depth_impacts_absent | fail | The installed CLI must return the correct observable verification state for a real two-hook host response. |
| migration_propagation_bounded | pass | Existing Run documents and history are readable; missing optional delivery evidence has a safe fallback. |
| failure_recovery_local | fail | A revision can affect downstream documents, evidence and approvals. An interrupted or uncertain change must be reconciled in Core before either surface declares success. |
| independently_acceptable | pass | Fixtures, native command and Companion interaction cases give observable acceptance. |

## PRD / SD Open Questions

| Question | Required gate | Impact |
|---|---|---|
| What should users see while the current chat's delivery is uncertain? | PRD | warn |
| How can the read-only UI match delivery and material without a duplicate source of truth? | SD | revise |
| How can a single human approval bind a complete candidate and its impact, and recover after concurrent work or a partial failure? | SD | revise |
| How can both surfaces identify the same durable document version while retaining honest labels for older records? | SD | revise |

## Context Graph Impact

- context_graph_impact: link_only
- context_graph_refs: CG-QUALITY-CONTRACT, CG-MCP-DISPATCH-ADAPTER
- context_graph_required_action: link
- context_graph_gate_effect: none
- context_graph_evidence: These existing nodes describe evidence boundaries and bound handoffs used here.

## Next Permissible Step

- next_allowed_action: Complete the UX Intent Definition, then prepare the PRD.
- forbidden_until_then: Implementation awaits the subsequent approved gates.

## Quality Outlook

Check two native hooks in both orders, disabled and untrusted targets, reader revision and focus transitions, same-version refresh, actual overflow under resize, and mouse, keyboard and touch disclosure. At all four gates exercise editing versus approval, stale/concurrent decisions, affected downstream items, and event/status agreement across retries, same-minute writes, another Run and reconnect.