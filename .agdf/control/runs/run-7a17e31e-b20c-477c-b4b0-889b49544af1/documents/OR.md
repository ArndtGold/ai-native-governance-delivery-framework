# OR: Codex startup checks, gate revisions and the Companion

Gate: OR
Type: Orchestration Report
Report mode: OR-full
Status: done

## Run

- run_id: run-7a17e31e-b20c-477c-b4b0-889b49544af1
- related_ur: .agdf/control/runs/run-7a17e31e-b20c-477c-b4b0-889b49544af1/documents/UR.md
- related_prd: .agdf/control/runs/run-7a17e31e-b20c-477c-b4b0-889b49544af1/documents/PRD.md
- related_sd: .agdf/control/runs/run-7a17e31e-b20c-477c-b4b0-889b49544af1/documents/SD.md
- related_tp: .agdf/control/runs/run-7a17e31e-b20c-477c-b4b0-889b49544af1/documents/TP.md
- related_qa_report: .agdf/control/runs/run-7a17e31e-b20c-477c-b4b0-889b49544af1/documents/QA_REPORT.md
- mode_slice_decision: structured_delivery
- current_gate: OR
- decision: pass

## Gate State

| Gate or step | Status | Evidence |
|---|---|---|
| UR | approved | .agdf/control/runs/run-7a17e31e-b20c-477c-b4b0-889b49544af1/documents/UR.md |
| Brownfield Review | done | .agdf/control/runs/run-7a17e31e-b20c-477c-b4b0-889b49544af1/documents/BROWNFIELD_REVIEW.md |
| Mode/Slice Decision | structured_delivery | .agdf/control/runs/run-7a17e31e-b20c-477c-b4b0-889b49544af1/documents/BROWNFIELD_REVIEW.md |
| PRD | approved | .agdf/control/runs/run-7a17e31e-b20c-477c-b4b0-889b49544af1/documents/PRD.md |
| SD | approved | .agdf/control/runs/run-7a17e31e-b20c-477c-b4b0-889b49544af1/documents/SD.md |
| TP | approved | .agdf/control/runs/run-7a17e31e-b20c-477c-b4b0-889b49544af1/documents/TP.md |
| Brownfield Analysis | done | .agdf/control/runs/run-7a17e31e-b20c-477c-b4b0-889b49544af1/documents/BROWNFIELD_ANALYSIS.md |
| CD+Tests | done | .agdf/control/runs/run-7a17e31e-b20c-477c-b4b0-889b49544af1/documents/CD_TESTS.md |
| CR | done | .agdf/control/runs/run-7a17e31e-b20c-477c-b4b0-889b49544af1/documents/CODE_REVIEW.md |
| TP Review | done | .agdf/control/runs/run-7a17e31e-b20c-477c-b4b0-889b49544af1/documents/TP_REVIEW.md |
| Clean Implementation Review | done | .agdf/control/runs/run-7a17e31e-b20c-477c-b4b0-889b49544af1/documents/CLEAN_IMPLEMENTATION_REVIEW.md |
| QA | approved | .agdf/control/runs/run-7a17e31e-b20c-477c-b4b0-889b49544af1/documents/QA_REPORT.md |
| UAT | approved | Approval: UAT · 2026-12-06 · presentation 39087ab2-5f28-4e7f-a129-76b30dd5f987 sha256:3ae45502bc63eeadb0b6577a64b0dacfb71511e577f61071a26884baa684dca3 |

## Run Status Card

| Run status | Value |
|---|---|
| Status | QA passed and the user accepted the displayed UAT on 6 December 2026. |
| Current gate | OR, the final reporting step. |
| Allowed now | Record this report against the accepted Run. |
| Blocked by | No open mandatory finding. |
| Missing approval | None. |
| Next step | Hand off the tested local changes for inclusion in the existing pull request. |
| Quality outlook | Verify hosted CI against the commit that contains the two local corrections. |

## Delivered

| Item | Evidence |
|---|---|
| The diagnostic distinguishes the runtime-check hook from the Companion startup hook. | The candidate CLI was compared with the native hook records and a fresh session. See the Task Plan Review, SCN-002. |
| A reviewer can read the complete revised gate document and approve the displayed replacement once. Core retains the previous decision until the replacement is accepted and records its archive and downstream effects. | Task Plan Review and Code Review cover all four gates, 22 gate/phase combinations, six interruption points and a native human PRD replacement. |
| The Companion keeps the selected draft readable when a newer version arrives. The event list exposes its complete text and distinguishes versioned requests, revisions and decisions. The chat activity follows the current work. | TP_REVIEW.md records AC-004 through AC-008, including the native UR approval to PRD drafting sequence. |
| The additional chat shortcut disappears when the open draft and confirmed chat decision match. The approval hint stays visible. | In a 784-pixel native Codex panel SD 1 was displayed next to the card. Closing the reader restored the button. Reopening it hid the button again. |
| All nine tasks and ten acceptance criteria are covered. The formal structure and code reviews passed. | TP_REVIEW.md, CLEAN_IMPLEMENTATION_REVIEW.md, CODE_REVIEW.md and QA_REPORT.md. |

## Not Delivered / Intentionally Deferred

| Item | Reason | Next owner or gate |
|---|---|---|
| Hosted CI for the final two working-tree corrections | The accepted candidate was built and verified locally. The recorded hosted CI result applies to the earlier published commit. | Pull request checks on the updated commit. |
| Production rollout | Acceptance covered the reviewed local build on macOS. | Release owner. |
| Approval of SD 1 in the disposable test Run | The pending decision was needed for observing the button. | That test Run remains independent. |

## Evidence

| Evidence | Source | Covers | Strength |
|---|---|---|---|
| Native desktop observations | probe-results/begleiter-revision-ug3xod2q/Pruefbericht/QA-2026-12-06/Desktop-Testlauf.json | Hook and status checks are referenced in TP_REVIEW.md. The desktop record contains both SD button states, the recorded UR outcome and the matching PRD activity. | direct |
| Automated and browser checks | CD_TESTS.md and the December 6 browser reports | 450 UI tests, 8 HTTP tests, 31 Chromium cases, the revision and recovery matrix, plus cross-chat, material mismatch and resize checks. | direct |
| Build and code applicability | CLEAN_IMPLEMENTATION_REVIEW.md and the December 5 reviewed-file hashes | The local 0.32.0+codex.local-d67ba85ee868 build, two corrected source files, their tests, package baseline and seven installed Core files. | direct |
| Human decisions | QA and UAT approval receipts in the main Run | The user approved the QA report and then the exact UAT presentation. | direct |

## Missing Evidence

| Missing evidence | Impact | Required next step |
|---|---|---|
| Hosted CI for the two final local changes | warn | Read CI on the updated pull request before making a claim about its published head. No mandatory Run evidence remains open. |

## Risks And Open Items

| Risk or open item | Impact | Owner or mitigation |
|---|---|---|
| The panel-to-chat association expires after 30 minutes. An older panel can keep showing the navigation button after a verified chat delivery. | warn | A freshly opened Companion in the same chat restores the association. The tested button navigates to the decision without approving it. |
| Historical receipts may lack a reliable document version. | warn | The existing event renderer omits an unverified version label. A current, verified receipt supplies the label. |

## Parent Reconciliation Handoff

- outcome: not_applicable
- disposition: not_applicable
- missing_evidence: none
- next_action: none

The evaluated Delivery Map has no applicable parent or programme aggregation for this Run.

## Context Graph Impact

- context_graph_impact: link_only
- context_graph_refs: CG-QUALITY-CONTRACT, CG-MCP-DISPATCH-ADAPTER
- context_graph_reconciliation: resolved
- context_graph_required_action: none
- context_graph_gate_effect: none
- context_graph_evidence: Brownfield Analysis identifies the existing quality and dispatch owners. The Clean Implementation Review verified the same boundaries in the candidate.

## Knowledge Persistence Decision

- memory_target: scope_artifact
- memory_reason: The exact candidate, acceptance evidence and panel correlation lifetime belong with the Run's durable test and review records.
- memory_refs: .agdf/control/runs/run-7a17e31e-b20c-477c-b4b0-889b49544af1/documents/TP_REVIEW.md, .agdf/control/runs/run-7a17e31e-b20c-477c-b4b0-889b49544af1/documents/QA_REPORT.md

## Next Permissible Step

- next_allowed_action: Hand off the two tested local corrections for the existing pull request and check CI on the updated commit.
- required_approval: none
- forbidden_until_then: Production publication follows the separate release process.

## Approval

The main Run contains both human approval receipts. This report closes its delivery record.
