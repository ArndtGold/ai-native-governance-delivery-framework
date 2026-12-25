# Brownfield Analysis: Independent verification of critical changes across a pull request

Gate: Brownfield Analysis
Type: Brownfield Analysis
Mode: pre_implementation_analysis
Status: done

## Run

- run_id: run-6bfe6b00-a185-4d8f-9dc7-9da5a2f5dd25
- mode: pre_implementation_analysis
- scope: T-001 through T-008 of TP 1, derived from SD 5 and PRD 4, approved UR 1
- reviewer: Codex
- reviewed_at: 2026-12-24
- evidence: All six bound source documents match their reviewed inputs. Repository baseline 07a7d636c3a4a157aaf4e98b1c64f151fc04ad5d on codex/quality-0.34.0. No tracked diff at inspection. Unrelated local control records remain outside this change.
- mode_slice_decision: structured_delivery

## Owners And Affected Interfaces

| Tasks | Current coverage | Reuse strategy | Evidence and change |
|---|---|---|---|
| T-001 | partially_done | extend | The Verification Effectiveness And Completion section of plugins/agdf/meta/contracts/quality.md already requires a critical negative case and targeted replay. Put the impact questions and independence threshold there. Link planning and review skills to this rule. |
| T-002 | not_done | new | The manifest in plugins/agdf/meta/agdf-plugin.definition.json has code-review and the optional discovery convention but no independent-verification. Add one shared judgment skill and guidance. The coordinator retains disposition. Reviewers receive a separate, bounded task on the active host and no control-write authority. |
| T-003 | partially_done | extend | packages/core/lib/control-evaluation/normalized-gaps.js owns six-column scanning, finding identity, per-field rules and diagnostics. packages/core/lib/control-state/run-steps.js validates review and internal CR recordings in separate branches. Share the prospective check across both before publication. |
| T-004 | partially_done | extend | qa-follow-up.js and closeout-readiness.js consume existing reports. Keep actual omission, false classification and independence checks with Code Review and QA. Use the existing report, UX Intent Fidelity and missing-evidence surfaces. |
| T-005 | partially_done | extend | The shared closeout contract, release-or and delivery-closeout distinguish Run results and handoff. Compare the entire target and head, including unassigned changes and current text, in the handoff. No new PR service or Run linkage. |
| T-006 | partially_done | extend | scripts/sync-request-activation-projections.js, sync-package-assets.js, verify-ci.mjs and ci-plan.mjs own regeneration and checks. The skill cases and evals/manifest.json use deterministic observations. Update their inventory and check packaged copies. |
| T-007 | partially_done | extend | The two historical objects are locally resolvable. Their delta includes the recovery, version and renderer tests plus three Core production files. Use the same test stimuli in isolated trees, keeping each implementation intact. No completed native qualification exists for the new skill. |
| T-008 | partially_done | extend | Existing Code Review, QA, comparison and CI owners retain responsibility. Actual candidate proof depends on the implementation and separate review. Local work cannot establish a future PR recommendation. |

## Reusable Components And Regression Risks

The bounded readRunArtefact helper in run-steps.js is available for the registered prior CR in this Run. Use its strict UTF-8 read at the existing review bound. Keep the 4096-character evidence limit and capped diagnostics. Refuse an unreadable registered predecessor or missing open finding before any write. Validate compact preventive references and new resolutions, preserving existing IDs, classifications, routes, honest open reports and unchanged historical rows. Retain the current OR restriction in run-operation-proof.js. Do not apply a new evidence grammar retrospectively in generic QA readers. No migration or parallel record store is needed.

Code Review must distinguish a pending check from a concrete defect. The claim, tested source, result, limit and next action belong in existing Markdown. QA checks actual observed behavior. The handoff owns the combined PR status. No UI component, new state authority or approval is needed. The declared BRAND.md digest matches SD §5. The key inspection is the visible output in SCN-023.

The same current host may share the author's assumptions. Keep the initial brief free of the author's verdict and withhold the prediction until the reviewer derives it. Limit retries to a single confirmed transient failure and retain unaffected work. Test changed sources, unknown task state, conflicts, grouped partial results, missing capability, and zero extra assignments on routine edits.

## Test Impact

- Start with the affected Core writer and compatibility fixtures in TP route W. Retain invalid-write snapshots, legacy reads, Quick and Verified Change scope and QA deviation behavior. Exercise both writer paths and the semantic gaps that the parser cannot infer.
- Use TP routes E and P. The generated Core definition is 0.33.0 against canonical sources and package 0.33.1. Regenerate matching assets before treating runtime failures as product findings. The current reviewed Copilot baseline is 468 files and 5032317 bytes with no reserve. Measure actual impact before updating any boundary. Check compatibility freshness and the full required build.
- For A–D use f04be157 and 781a87325. Distinguish the retry from unsafe cleanup and separate the failure branches. The version test currently observes family_result.document_version. The recorded replacement in revision-approval.js carries document_version. Read the matching persisted receipt as well. Inspect actual rendered headings. Keep synthetic inode refusal evidence in run-lock-test.js scoped to its simulation.
- Installed command paths alone do not prove a separate return. Route H needs one real case C observation per host. A missing host, missing observation or inconclusive result remains visible and cannot yield a supported pass. M, L and I also require current comparison inputs before any real merge recommendation.

## Context Graph Impact

- memory_target: context_graph
- memory_reason: The shared verification rule affects durable evidence reuse and review authority across later Runs.
- memory_refs: .agdf/control/CONTEXT_GRAPH.md, CG-QUALITY-CONTRACT
- context_graph_impact: update_existing_node
- context_graph_refs: CG-QUALITY-CONTRACT
- context_graph_reconciliation: open_gap
- context_graph_required_action: update
- context_graph_gate_effect: warning
- context_graph_evidence: The existing node already binds evidence to scope, host and candidate. Reconcile its critical-only delegation, qualification limits and exit criterion with actual sources and evidence in T-006 before clean handoff.

## Minimal Safe Implementation Path

First extend the shared policy and skill coordinator, then the common fresh-write check with refusal tests. Connect QA and closeout to the same evidence. Generate only through current owners. Use the existing checks before adding focused missing observations. Qualify the packaged candidate, obtain independent review of actual critical changes and keep unresolved host or comparison evidence in its owning step.

## Decision

- decision: pass
- current_coverage: partially_done
- reuse_strategy: extend existing owners and add only the approved evidence-only skill.
- transparency: Existing authority, route and historical proofs remain intact. The approved plan provides concrete checks and recovery actions for each identified implementation risk.
- missing_evidence: No blocking implementation-path uncertainty. Implementation, native delegation, independent review, package qualification, CI and a live PR assessment remain unverified.
- required_next_step: Implement and test the approved TP under CD+Tests.
