# OR: MCP dependency corrections for AGDF 0.34.0 in PR #105

Gate: OR
Type: Orchestration Report
Report mode: OR-full
Status: done

## Run

- run_id: run-69977552-ee89-4fb0-b013-a50070d65058
- related_ur: .agdf/control/runs/run-69977552-ee89-4fb0-b013-a50070d65058/documents/UR.md
- related_prd: .agdf/control/runs/run-69977552-ee89-4fb0-b013-a50070d65058/documents/PRD.md
- related_sd: .agdf/control/runs/run-69977552-ee89-4fb0-b013-a50070d65058/documents/SD.md
- related_tp: .agdf/control/runs/run-69977552-ee89-4fb0-b013-a50070d65058/documents/TP.md
- related_qa_report: .agdf/control/runs/run-69977552-ee89-4fb0-b013-a50070d65058/documents/QA_REPORT.md
- mode_slice_decision: structured_delivery
- current_gate: OR
- decision: pass

The maintainer accepted the local changes to codex/release-0.34.0 based on 3df33bebbd6192872597fda2c75ce9ddd902b4d6. The [Run record](../RUN_STATE.md) contains the approval history. The delivery scope ends at the reviewed local candidate. Remote verification remains due under the approved plan.

## Gate State

| Gate or step | Status | Evidence |
|---|---|---|
| UR | approved | .agdf/control/runs/run-69977552-ee89-4fb0-b013-a50070d65058/documents/UR.md |
| Brownfield Review | done | .agdf/control/runs/run-69977552-ee89-4fb0-b013-a50070d65058/documents/BROWNFIELD_REVIEW.md |
| Mode/Slice Decision | structured_delivery | [Scope decision](BROWNFIELD_REVIEW.md) |
| PRD | approved | .agdf/control/runs/run-69977552-ee89-4fb0-b013-a50070d65058/documents/PRD.md |
| SD | approved | .agdf/control/runs/run-69977552-ee89-4fb0-b013-a50070d65058/documents/SD.md |
| TP | approved | .agdf/control/runs/run-69977552-ee89-4fb0-b013-a50070d65058/documents/TP.md |
| Brownfield Analysis | done | .agdf/control/runs/run-69977552-ee89-4fb0-b013-a50070d65058/documents/BROWNFIELD_ANALYSIS.md |
| CD+Tests | done | .agdf/control/runs/run-69977552-ee89-4fb0-b013-a50070d65058/documents/CD_TESTS.md |
| CR | done | .agdf/control/runs/run-69977552-ee89-4fb0-b013-a50070d65058/documents/CODE_REVIEW.md |
| TP Review | pass | [Local coverage and scheduled remote checks](TP_REVIEW.md) |
| Clean Implementation Review | pass | [Shared checks and fallback boundaries](CLEAN_IMPLEMENTATION_REVIEW.md) |
| QA | approved | .agdf/control/runs/run-69977552-ee89-4fb0-b013-a50070d65058/documents/QA_REPORT.md |
| UAT | approved | Approval: UAT · 2026-12-26 · presentation 477c7dba-5589-4886-93e2-077bc3e77bcd sha256:2ee836d32163728f2dbec24a3964204df389fb6041e981b04cb9e067ccaecb75 |

## Run Status Card

| Run status | Value |
|---|---|
| Status | Local corrections accepted |
| Current gate | OR |
| Allowed now | Document the accepted delivery and its limits |
| Blocked by | No local blocker. Actual PR comparison requires an authorized update. |
| Missing approval | None for this Run. Version control and publication require separate instructions. |
| Next step | Prepare the version control handoff for PR #105. |
| Quality outlook | Local QA passed. Keep the remote comparison and all required CI results open before any merge decision. |

## Delivered

| Item | Evidence |
|---|---|
| Corrected server and client 2.6.0, Core 2.6.0, Zod 4.6.7 and cross-spawn 7.1.1 in the applicable dependency trees | [Audit comparison](CD_TESTS.md#dependencies-and-assembly) |
| A verified SDK with four runtime packages including @opentelemetry/api 1.9.1. The test client and cross-spawn stay outside the production server. | [Independent inventory](CODE_REVIEW.md#inventory) |
| Shared Core validation for CLI staging and reuse. Altered, missing or mixed dependencies prevent verified execution. An intact installation can run again. | [Admission and recovery](CODE_REVIEW.md#admission) |
| Regenerated SDK evidence, plugin metadata, distribution diagram, metrics and compatibility evidence | [Implementation review](CLEAN_IMPLEMENTATION_REVIEW.md) and [documentation impact](QA_REPORT.md#3-evidence) |

T-001 through T-006 are complete. T-007 is partially complete. Its local comparison covered all 26 changed product and evidence files and three archives. The product manifest SHA-256 is a3672425cb298f3217b28b181f87b351f40d60804783722a26b86e4117ef110f. Run records are separate. The [test report](CD_TESTS.md#regression-and-candidate-review) gives the individual archive digests.

## Not Delivered / Intentionally Deferred

| Item | Reason | Next owner or gate |
|---|---|---|
| Commit, push, PR update and the remote part of SCN-012 | UAT accepted the local candidate. No VCS action was authorized in this step. | PR maintainer |
| Merge, tag, publication and deployment | Outside the approved scope | Release maintainer |
| Unrelated UI development packages | Existing findings outside the four original MCP warnings | Separate dependency change |
| Additional native host qualification and a change to the Windows timeout | Neither belongs to this correction | Existing host and CI owners |

## Evidence

| Evidence | Source | Covers | Strength |
|---|---|---|---|
| Full and production npm audits | [Baseline and candidate](CD_TESTS.md#dependencies-and-assembly) and [independent replay](CODE_REVIEW.md#audits) | MCP 4 to 0 and 2 to 0. UI 7 to 4 and 3 to 0. | direct |
| Two builds, clean archive consumer, real plugin preparation and negative cases | [Effective behavior](CD_TESTS.md#effective-behavior) | SDK membership, byte coverage, refusal, repair and retention | direct |
| Complete MCP suite, two CLI lifecycle suites, 473 UI tests, 8 service tests and 56 compatibility cases | [QA evidence](QA_REPORT.md#3-evidence) | Regression coverage on macOS x86_64 with Node 22.22.3 and npm 12.1.0 | direct |
| Fresh reviewer verify105runtime recorded expectations before inspecting the candidate | [Independent return](CODE_REVIEW.md#scn-011) | All four warnings, verified startup and both packaged protocols. No discrepancy left open. | direct |

## Missing Evidence

| Missing evidence | Impact | Required next step |
|---|---|---|
| PR head, description and Linux and Windows check results for the reviewed candidate | warn | After an authorized update, match the pushed files to the manifest and record actual check links for SCN-012 before assessing merge readiness. |
| New native host observations and pre-tag qualification | warn | Limit claims to the tested local paths and apply RELEASE.md at the release decision. |

## Risks And Open Items

| Risk or open item | Impact | Owner or mitigation |
|---|---|---|
| The UI development audit still reports Vite as critical and jsdom, parse5 and ws as high. All four were present at baseline. | warn | Address the development toolchain separately. |
| A product change after verification invalidates affected observations. | warn | Reconcile the candidate before handoff and repeat affected checks, including independent verification of critical corrections. |
| The Windows outcome remains unknown for this candidate. | warn | Keep the existing timeout and inspect the actual job result. |

Core retains a three-package inventory only for the eight named historical releases that need inspection. Retire that path when those installations no longer need support. The existing operator override uses a separate unverified cache. Unsetting it restores the full verification requirement. No current verification failure selects the historical inventory.

## Context Graph Impact

- context_graph_impact: none
- context_graph_refs: CG-MCP-DISPATCH-ADAPTER, CG-QUALITY-CONTRACT
- context_graph_reconciliation: not_applicable
- context_graph_required_action: none
- context_graph_gate_effect: none
- context_graph_evidence: Core and CLI retain their existing responsibilities. The implementation and QA reviews found no change to the governing contract or its ownership.

## Knowledge Persistence Decision

- memory_target: scope_artifact
- memory_reason: The dependency versions, measured behavior and independent observations apply to this release candidate.
- memory_refs: CD_TESTS.md, CODE_REVIEW.md, TP_REVIEW.md, CLEAN_IMPLEMENTATION_REVIEW.md and QA_REPORT.md

## Next Permissible Step

- next_allowed_action: Prepare the delivery-closeout handoff for PR #105 using the reviewed candidate and the outstanding SCN-012 obligation.
- required_approval: none
- forbidden_until_then: No automatic commit, push, PR edit, merge, tag, publication or deployment.

## Approval

OR records the accepted local outcome. It grants no further authority.

## AGDF Approval Summary (de; source=en)

- Ergebnis: Die vier MCP-Befunde für PR #105 sind lokal behoben und unabhängig nachgeprüft. QA und Nutzerabnahme sind freigegeben.
- Grenzen: Der Abgleich mit dem hochgeladenen Stand und die GitHub-Prüfungen einschließlich Windows stehen aus. Es gab keinen Commit, Push oder Release.
- Risiken: Bei den UI-Entwicklungsabhängigkeiten bleiben vier ältere Warnungen, davon eine kritische in Vite.
- Nächster Schritt: Die Übergabe für PR #105 vorbereiten.
