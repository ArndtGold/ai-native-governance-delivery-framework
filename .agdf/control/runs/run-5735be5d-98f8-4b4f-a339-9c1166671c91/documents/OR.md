# OR: Companion activity structure slice

Gate: OR
Type: Orchestration Report
Report mode: OR-full
Status: done

## Run

- run_id: run-5735be5d-98f8-4b4f-a339-9c1166671c91
- related_ur: .agdf/control/runs/run-5735be5d-98f8-4b4f-a339-9c1166671c91/documents/UR.md
- related_prd: .agdf/control/runs/run-5735be5d-98f8-4b4f-a339-9c1166671c91/documents/PRD.md
- related_sd: .agdf/control/runs/run-5735be5d-98f8-4b4f-a339-9c1166671c91/documents/SD.md
- related_tp: .agdf/control/runs/run-5735be5d-98f8-4b4f-a339-9c1166671c91/documents/TP.md
- related_qa_report: .agdf/control/runs/run-5735be5d-98f8-4b4f-a339-9c1166671c91/documents/QA_REPORT.md
- mode_slice_decision: structured_slice
- current_gate: OR
- decision: pass
- qa_acceptance: accepted_with_deviations
- accepted_qa_deviations_digest: sha256:43417275746a83eca932097dcd984e66e16b004b4e2336a7937e380c42238c80

## Gate State

| Gate or step | Status | Evidence |
|---|---|---|
| UR | approved | .agdf/control/runs/run-5735be5d-98f8-4b4f-a339-9c1166671c91/documents/UR.md |
| Brownfield Review | done | .agdf/control/runs/run-5735be5d-98f8-4b4f-a339-9c1166671c91/documents/BROWNFIELD_REVIEW.md |
| Mode/Slice Decision | structured_slice | .agdf/control/runs/run-5735be5d-98f8-4b4f-a339-9c1166671c91/documents/BROWNFIELD_REVIEW.md |
| PRD | approved | .agdf/control/runs/run-5735be5d-98f8-4b4f-a339-9c1166671c91/documents/PRD.md |
| SD | approved | .agdf/control/runs/run-5735be5d-98f8-4b4f-a339-9c1166671c91/documents/SD.md |
| TP | approved | .agdf/control/runs/run-5735be5d-98f8-4b4f-a339-9c1166671c91/documents/TP.md |
| Brownfield Analysis | done | .agdf/control/runs/run-5735be5d-98f8-4b4f-a339-9c1166671c91/documents/BROWNFIELD_ANALYSIS.md |
| CD+Tests | done | .agdf/control/runs/run-5735be5d-98f8-4b4f-a339-9c1166671c91/documents/CD_TESTS.md |
| CR | done | .agdf/control/runs/run-5735be5d-98f8-4b4f-a339-9c1166671c91/documents/CODE_REVIEW.md |
| QA | approved | .agdf/control/runs/run-5735be5d-98f8-4b4f-a339-9c1166671c91/documents/QA_REPORT.md |
| UAT | approved | Approval: UAT · 2026-11-17 · presentation 0d36e41b-3f25-48c7-a1a3-652abab88308 sha256:dc1640c010d0339699e90fc558afd09315f0bc5db6c8882da627f1fc63256408 |

## Run Status Card

This is a compact projection of the control state. It does not replace gate-check, QA, OR or approvals.

| Run status | Value |
|---|---|
| Status | closing at OR |
| Current gate | OR |
| Allowed now | record this OR; delivery handoff without automatic VCS actions |
| Blocked by | none |
| Missing approval | none |
| Next step | push local commit 471a2b8b to PR #80 on explicit instruction; PR #80 merge by the owner |
| Quality outlook | Structure slice is sound: single owners, no behaviour change, all three reviews pass, PR CI green on Linux and Windows; residual risk is limited to the unobserved macOS link path and a pre-existing Windows timing race in the Companion journal. The larger UR goal (parts A, B, D) is not delivered by this Run. |

## Delivered

| Item | Evidence |
|---|---|
| One canonical host-neutral activity policy in Core (`packages/core/lib/companion/activity.js`) with a byte-identical, test- and integrity-checked Claude Companion copy; no dynamic host-template import | commit f66735b5; CODE_REVIEW.md; CLEAN_IMPLEMENTATION_REVIEW.md |
| One Codex Companion hook profile module shared by build and runtime integrity check | commit f66735b5; runtime-integrity-layout-test deviating-label case |
| One bounded owned-lock wait helper (`withOwnedFileLockWait`) used by journal and activity store | commit f66735b5; run-lock-test.js (in CI via `test:run-lock`) |
| Link-safe Codex activity store reads (link check, `O_NOFOLLOW`, descriptor identity) | commit f66735b5; SCN-008 in PR CI on Linux 22/24 and Windows |
| Core Companion activity tests wired into the CI chain `test:companion-run-view` | commit d41ba108; evidence record; PR CI run 44085425785 |
| SoT registry row for the activity policy owner | commit 471a2b8b (local, not pushed) |

## Not Delivered / Intentionally Deferred

| Item | Reason | Next owner or gate |
|---|---|---|
| UR part A: resolve the Companion concept limits (turn-scoped working state, planned-UR correlation, missed turn end) | Outside this structured_slice by the recorded Mode/Slice Decision | Owner decision; new Run from the remaining UR scope, starting at UR |
| UR part B: native verification of host assumptions (Claude `tool.call` shape, Codex `PostToolUse` before `Stop`, 3 s hook timeout on cold Windows start) | Outside this slice | Same new Run |
| UR part D: test and process items (UI test with `data: null`, Copilot baseline guidance, worktree setup order) | Outside this slice | Same new Run |
| macOS observation of SCN-008 (QA-002) | No macOS runner in PR CI, no macOS host | AGDF maintainer; macOS run or macOS CI runner |

## Evidence

| Evidence | Source | Covers | Strength |
|---|---|---|---|
| Code Review pass, no normalized finding | CODE_REVIEW.md | f66735b5 diff | direct |
| TP Review pass, T-001 to T-007 and AC-001 to AC-005 mapped | TP_REVIEW.md | approved TP | direct |
| Clean Implementation Review pass | CLEAN_IMPLEMENTATION_REVIEW.md | single ownership, layering | direct |
| Local verification on Windows 11 (CLI scripts, integrity, UI typecheck and 380 vitest, MCP contract, Core 422 of 428 with 4 known EPERM and 2 skipped, compatibility 56/0) | CD_TESTS.md | T-001 to T-007 | direct |
| SCN-008 file-link and junction cases in a Linux container (non-root) | evidence record d41ba108 | AC-004 on Linux | direct |
| PR CI run 44085425785 at d41ba108: 183 checks green; SCN-008 in `CI / Install · Linux22 3of4`, `Linux24 3of4`, `Win22 9of11` | GitHub Actions; evidence record | AC-004, regression suites | direct |
| Accepted QA deviation QA-002 | QA_REPORT.md QA Deviation Acceptance; `Approval: QA` | macOS gap | direct |

## Missing Evidence

| Missing evidence | Impact | Required next step |
|---|---|---|
| SCN-008 on macOS (QA-002, accepted deviation) | warn | Run `codex-companion-activity-test.js` on macOS or add a macOS CI runner |
| Native Claude Code / Codex host observation | warn | Not required for this slice (no visible behaviour change); covered by UR part B in a later Run |
| PR CI on commit 471a2b8b | warn | Push to PR #80 on explicit instruction and let CI run; the change is one registry row and passed community-health and compatibility checks locally |

## Risks And Open Items

| Risk or open item | Impact | Owner or mitigation |
|---|---|---|
| macOS-specific defect in the linked-store protection stays undetected | warn | Accepted deviation QA-002; AGDF maintainer follow-up |
| Pre-existing Companion journal reservation race on slow Windows hosts (one CI attempt failed, rerun and 10 local runs passed) | warn | Unchanged by this slice; candidate for a separate fix |
| 23 further Core test files on `main` never run in CI | warn | Handled in Run run-cc6f5d1f-88f0-43e8-91ba-85a614233d97 |
| One CI poll may show no activity when the store is replaced between open and `lstat` | warn | Self-heals on the next poll; writers are locked |

## Parent Reconciliation Handoff

Optional evaluated projection. Keep Child delivery status separate.

- outcome: not_applicable
- target_run_id: none
- disposition: not_applicable
- evidence: the Run declares no `OR | reconciles_with | parent_run:<run_id>` relationship
- missing_evidence: none
- next_action: none

## Programme Aggregation Readiness

Optional Parent/programme projection. It is evidence, not approval.

- startable: false
- final_ready: false
- acceptance_ref: none
- evidence: this Run is not a Parent or programme run
- missing_evidence: not applicable
- next_action: none

## Context Graph Impact

- context_graph_impact: link_only
- context_graph_refs: .agdf/control/SOT_REGISTRY.md
- context_graph_reconciliation: resolved
- context_graph_required_action: none
- context_graph_gate_effect: none
- context_graph_evidence: commit 471a2b8b adds the registry row for `packages/core/lib/companion/activity.js` as canonical owner with its checked Claude Companion copy; no Context Graph node is needed

## Knowledge Persistence Decision

- memory_target: sot_registry
- memory_reason: the activity policy now has a single canonical owner that future changes must find
- memory_refs: .agdf/control/SOT_REGISTRY.md

## Next Permissible Step

- next_allowed_action: delivery handoff for PR #80; push commit 471a2b8b and any merge only on the owner's explicit instruction
- required_approval: none
- forbidden_until_then: automatic push, merge or release

## Approval

OR does not approve later gates. It records the next permissible step.
