# Brownfield Analysis: Implementation path for revision decisions and Codex diagnostics

Mode: pre_implementation_analysis
Owner: Codex
Reviewed: 2026-12-01

## Decision
- decision: pass

## Scope and evidence

Approved TP sha256:f3de286d8ba20e17522706b70e52cf8bc7db3e0efcbb747e3e5041130ebe1944 covers tasks T-001 to T-009 and nineteen scenarios. Confirmed the source bindings to the approved PRD and SD and the analytical inputs. There is a bounded implementation path through existing owners. This internal analysis records preparation only. Runtime effects and user acceptance require their own evidence.

## Existing coverage and reuse

| Area | Coverage | Owner and existing evidence | Minimal change and regression risk |
|---|---|---|---|
| Native observation | partially_done | CLI codex-hooks.js, native Codex hooks/list, installed hooks/codex.json, codex-hook-observation-test.js | Narrow command identity matching to the shipped runtime-check command under the existing plugin and event. Keep exact native metadata validation and historical single-hook fixtures. Both hooks currently share the manifest but have different commands. A trusted Companion is insufficient. |
| Source and proposal version | partially_done | Core artefact-bindings, decision material, run operations and run-source-revisions | Extend versioned receipt readers/writers under the Run lock. Preserve legacy reads and immutable history. Bounded journal order or digest alone cannot identify a document occurrence. |
| Candidate and approval | partially_done | presentation-delivery.js selects and binds prepared decisions per connection. approval-command.js, gate-approval-validator.js, approval-operations.js and run-revision.js own the accepted decision, source and impact. | Bind complete candidate and assessed consequences before a deliberate response. Keep effective approvals while editing. Extend these owners in place and preserve eligibility defined by run-revision-boundary.js. |
| Crash/replay and archive | partially_done | run-step-transaction.js already verifies owned outputs, prior state, archive digest and original operation. run-step-transaction-test.js has actual process interruption checkpoints. | Extend the versioned journal and proof of combined source and approval effects. Validate original operation on recovery and test crash boundaries. Sequential independent public writes cannot implement one decision safely. |
| Event mapping and display | partially_done | companion/events.js classifies draft writes as document_recorded. read-companion-events.js deduplicates by event id and bounds returned history. CompanionCard and the shared localized event renderer consume the projection. | Extend existing schema/validations and localized rendering. Preserve older lines with unknown versions. Deduplicate confirmed facts by scoped operation and kind. Recovery and historical replies must not add another success. |
| Chat/status integration | partially_done | codex-activity.js records native activity scoped by session/turn. presentation-delivery.js scopes its cache by connection. Companion continuation binding checks snapshot/run/revision. The Codex host provides its activity-summary action. | Host activity is separate from delivered decision proof. Attach read-only acknowledgement only with a proven chat and exact material. Unknown or expired delivery preserves navigation. Report actual localized status via the supported host adapter and verify headings on the native build. No second decision owner. |
| Reader and layout | partially_done | useCompanionReader, CompanionWorkspace, CompanionContinuationAction and CompanionCard own retained text, choice, focus, retry, polling and rows. Current panel contains a persistent update strip and wrapping text. | Split the row's time/message and retain the original text for disclosure. Keep one owner for captured reader bytes, use existing UI tokens, and reuse browser fixtures. Isolate small display components if needed to avoid growing the central workspace. |

## Interfaces, compatibility and tests

The native diagnostic is read-only. Source proposal, approval, archive and dependent state span a single authoritative Run. Distinct connections, stale previews, conflicts and interrupted writes are real interface risks. Continue to accept legacy receipt and event formats without imputing a missing document ordinal. Preserve the existing working-file and formal archive model. Validate changed schemas at both producers and readers. Extend the planned Core transaction and event tests, MCP transport/continuation, CLI status, browser interaction and native comparison through their normal entry points.

## Minimal clean implementation path

Start with the command observer and its regression cases. In Core establish version bindings, then presentation and one recoverable approval before publishing downstream result projections. For the Companion, keep the reader and event-row changes isolated from the gate action and reuse localized facts. Join the pieces in the existing Codex bridge and verify the assembled build against all four gates. Existing older sources and new authority remain separate in the reviewed design.

## Remaining evidence and context graph

Native changed-build behavior, cross-connection delivery acknowledgement, browser layout, exact crash recovery and independent human choice are untested at this step. These are execution and QA obligations in the approved TP. Use the existing context graph links CG-QUALITY-CONTRACT and CG-MCP-DISPATCH-ADAPTER. No new graph node is needed for this analysis. The next step is fresh gate-check routing for CD+Tests.