# OR: Fix regressions from PR #96 in lock reclaim, archive recovery and Git repository detection

Gate: OR
Type: Orchestration Report
Report mode: OR-full
Status: done

## Run

- run_id: run-50ea0f4f-4d5e-42e6-b99d-c1de367db8ac
- related_ur: .agdf/control/runs/run-50ea0f4f-4d5e-42e6-b99d-c1de367db8ac/documents/UR.md
- related_prd: .agdf/control/runs/run-50ea0f4f-4d5e-42e6-b99d-c1de367db8ac/documents/PRD.md
- related_sd: .agdf/control/runs/run-50ea0f4f-4d5e-42e6-b99d-c1de367db8ac/documents/SD.md
- related_tp: .agdf/control/runs/run-50ea0f4f-4d5e-42e6-b99d-c1de367db8ac/documents/TP.md
- related_qa_report: .agdf/control/runs/run-50ea0f4f-4d5e-42e6-b99d-c1de367db8ac/documents/QA_REPORT.md
- mode_slice_decision: structured_slice
- current_gate: OR
- decision: pass

## Gate State

| Gate or step | Status | Evidence |
|---|---|---|
| UR | approved | .agdf/control/runs/run-50ea0f4f-4d5e-42e6-b99d-c1de367db8ac/documents/UR.md |
| Brownfield Review | done | .agdf/control/runs/run-50ea0f4f-4d5e-42e6-b99d-c1de367db8ac/documents/BROWNFIELD_REVIEW.md |
| Mode/Slice Decision | structured_slice | One outcome with one owner: restore five behaviors that PR #96 broke in shared Core code. Interfaces and record formats stay unchanged. |
| PRD | approved | .agdf/control/runs/run-50ea0f4f-4d5e-42e6-b99d-c1de367db8ac/documents/PRD.md |
| SD | approved | .agdf/control/runs/run-50ea0f4f-4d5e-42e6-b99d-c1de367db8ac/documents/SD.md |
| TP | approved | .agdf/control/runs/run-50ea0f4f-4d5e-42e6-b99d-c1de367db8ac/documents/TP.md |
| Brownfield Analysis | done | .agdf/control/runs/run-50ea0f4f-4d5e-42e6-b99d-c1de367db8ac/documents/BROWNFIELD_ANALYSIS.md |
| CD+Tests | done | .agdf/control/runs/run-50ea0f4f-4d5e-42e6-b99d-c1de367db8ac/documents/CD_TESTS.md |
| CR | done | .agdf/control/runs/run-50ea0f4f-4d5e-42e6-b99d-c1de367db8ac/documents/CODE_REVIEW.md |
| QA | approved | .agdf/control/runs/run-50ea0f4f-4d5e-42e6-b99d-c1de367db8ac/documents/QA_REPORT.md |
| UAT | approved | Approval: UAT · 2026-12-22 · presentation b591be20-5fcd-4979-b84f-1075dba59f2f sha256:d1ac5d5d3fe6fdcc9229809c9a44c86cb93033a1b70c091f606522a989928042 |

## Run Status Card

| Run status | Value |
|---|---|
| Status | Accepted by the user, uncommitted in the working tree of main 20e29bb4 |
| Current gate | OR |
| Allowed now | Record this report |
| Blocked by | None |
| Missing approval | None |
| Next step | Confirm completion of this run and stop |
| Quality outlook | All seven acceptance criteria are covered on Windows and partly on Linux. macOS and the complete CI chain are still unverified. |

## Delivered

| Item | Evidence |
|---|---|
| Git repositories with reftable storage are recognized as repositories | `packages/core/lib/repository-context-reader.js`; AC-001 |
| A writer that loses the cleanup of a dead lock gets a retryable error | `packages/core/lib/owned-file-lock.js`; AC-002, SD version 3 section SDD-002 |
| Leftover `.reclaim` files no longer block writing | `packages/core/lib/owned-file-lock.js`; AC-003 |
| An interrupted archive step can be rolled back and applied again | `packages/core/lib/control-state/run-archive-ownership.js` and `run-step-transaction.js`; AC-004 and AC-005 |
| File systems without file identities get a clear error and no leftover files | `packages/core/lib/owned-file-lock.js`; AC-006 |
| New and extended regression tests | `run-lock-test.js`, `run-command-revision-test.js`, `task-target-resolution-test.js` and `fixtures/transaction-checkpoints.js` in `packages/core/test` |
| Updated Copilot payload baseline | `plugins/agdf/meta/copilot-payload-baseline.json`; payload budget suite passes |

## Not Delivered / Intentionally Deferred

| Item | Reason | Next owner or gate |
|---|---|---|
| Commit, push, pull request, version bump and release | Not requested; the accepted result is the local working tree | Repository owner on separate instruction |
| Repair of `control-read-snapshot-test.js`, case "deterministic mutations", in WSL | It fails in the same way on unchanged main and is outside the approved scope | Core maintainers in a separate task |
| Code from PR #84 and PR #89 | Excluded by the approved UR | Separate review |

## Evidence

The accepted state is `git diff HEAD` with SHA-256 0b155e752b2e388f6f6e96e28b0b019abc977088ef46bfd62e991b84d9520594 (nine files). It was checked again on 2026-12-22 after user acceptance and is unchanged.

| Evidence | Source | Covers | Strength |
|---|---|---|---|
| Regression tests for the five defects | CD_TESTS.md | AC-001 to AC-006. The new tests fail on the base implementation and pass with the change. | direct |
| 30 suites on Windows | CD_TESTS.md and `evidence/CLI-SUITES-02.md` | AC-007. 27 suites exit 0. Three exit 1 only because four tests need symbolic links, which this account cannot create. | direct |
| Linux run in WSL with the same source | `evidence/LINUX-SUITES-02.md` and `evidence/CLI-SUITES-02.md` | The four symbolic link tests pass there. The reftable case is skipped because Git 2.43 cannot create such a repository. | direct |
| Performance comparison with main | `evidence/PERFORMANCE-COMPARISON-02.md` | No measurable difference in five alternating rounds | direct |
| Independent review of the first implementation | CODE_REVIEW.md | One important and four smaller findings, all fixed. The author checked the fixes; the independent reviewer did not see them again. | direct |
| File systems with inode 0 and interruption by power loss | CD_TESTS.md | AC-004 and AC-006 through injected values and checkpoints, not on real hardware | indirect |

## Missing Evidence

| Missing evidence | Impact | Required next step |
|---|---|---|
| Complete `verify:ci` chain and pull-request CI | warn | Run them before a merge |
| macOS and the MCP server suite on Linux | warn | Covered by pull-request CI if a pull request is opened |
| Second independent look at the fixes for the review findings | warn | Review the pull request before a merge |

## Risks And Open Items

| Risk or open item | Impact | Owner or mitigation |
|---|---|---|
| The archive rollback now removes one unrecorded file of its own operation | warn | Order, path, identity and content limit this; five kinds of foreign content keep recovery refused |
| The cold start of the MCP server is close to its limit on this machine (highest value 2474 ms of 2500 ms), with and without the change | warn | Core maintainers; watch the value in CI |
| TP version 2 says that the absolute performance limits also fail here without the change. This did not hold. | warn | Corrected in CD+Tests, TP Review and QA; the approved TP stays unchanged as a record |

## Context Graph Impact

- context_graph_impact: none
- context_graph_refs: none
- context_graph_reconciliation: not_applicable
- context_graph_required_action: none
- context_graph_gate_effect: none
- context_graph_evidence: The Brownfield Review found no Context Graph node or source-of-truth entry for owned file locks, archive ownership or repository detection, and no ownership changed.

## Knowledge Persistence Decision

- memory_target: scope_artifact
- memory_reason: The results concern this change only.
- memory_refs: SD.md, CD_TESTS.md, CODE_REVIEW.md, QA_REPORT.md and the evidence files of this Run

## Next Permissible Step

- next_allowed_action: Confirm completion of this run and stop.
- required_approval: none
- forbidden_until_then: No commit, push, pull request, version bump or release is authorized by this report.

## Approval

OR records the accepted local result. It does not approve later steps.

## AGDF Approval Summary (de; source=en)

- Ergebnis: Alle fünf Fehler aus PR #96 sind behoben, QA und Nutzerabnahme sind freigegeben.
- Prüfung: Alle sieben Kriterien sind erfüllt. Unter Windows bestehen 27 von 30 Testreihen vollständig; in den anderen drei scheitern nur vier Tests an fehlenden Rechten für symbolische Links. Diese vier bestehen unter Linux.
- Grenzen: Nicht geprüft sind die vollständige CI-Kette, macOS und die MCP-Testreihe unter Linux. Die Korrekturen nach dem unabhängigen Review hat nur der Autor geprüft.
- Risiken: Der Kaltstart des MCP-Servers liegt auf diesem Rechner nah am Grenzwert, mit und ohne Änderung. Das Zurückrollen entfernt jetzt eine noch nicht verzeichnete Datei der eigenen Operation, eng begrenzt.
- Nächster Schritt: Den Lauf abschließen. Die Änderung liegt lokal vor und ist nicht committet.
