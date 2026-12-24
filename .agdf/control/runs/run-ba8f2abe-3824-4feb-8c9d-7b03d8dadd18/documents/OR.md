# OR: Fix review findings from PR #89 in revision presentation, approval and companion status

Gate: OR
Type: Orchestration Report
Report mode: OR-full
Status: done

## Run

- run_id: run-ba8f2abe-3824-4feb-8c9d-7b03d8dadd18
- related_ur: .agdf/control/runs/run-ba8f2abe-3824-4feb-8c9d-7b03d8dadd18/documents/UR.md
- related_prd: .agdf/control/runs/run-ba8f2abe-3824-4feb-8c9d-7b03d8dadd18/documents/PRD.md
- related_sd: .agdf/control/runs/run-ba8f2abe-3824-4feb-8c9d-7b03d8dadd18/documents/SD.md
- related_tp: .agdf/control/runs/run-ba8f2abe-3824-4feb-8c9d-7b03d8dadd18/documents/TP.md
- related_qa_report: .agdf/control/runs/run-ba8f2abe-3824-4feb-8c9d-7b03d8dadd18/documents/QA_REPORT.md
- mode_slice_decision: structured_slice
- current_gate: OR
- decision: pass

## Gate State

| Gate or step | Status | Evidence |
|---|---|---|
| UR | approved | .agdf/control/runs/run-ba8f2abe-3824-4feb-8c9d-7b03d8dadd18/documents/UR.md |
| Brownfield Review | done | .agdf/control/runs/run-ba8f2abe-3824-4feb-8c9d-7b03d8dadd18/documents/BROWNFIELD_REVIEW.md |
| Mode/Slice Decision | structured_slice | One outcome with one owner: a revised version can be read, decided and recorded without a dead end. Interfaces and record formats stay unchanged. |
| PRD | approved | .agdf/control/runs/run-ba8f2abe-3824-4feb-8c9d-7b03d8dadd18/documents/PRD.md |
| SD | approved | .agdf/control/runs/run-ba8f2abe-3824-4feb-8c9d-7b03d8dadd18/documents/SD.md |
| TP | approved | .agdf/control/runs/run-ba8f2abe-3824-4feb-8c9d-7b03d8dadd18/documents/TP.md |
| Brownfield Analysis | done | .agdf/control/runs/run-ba8f2abe-3824-4feb-8c9d-7b03d8dadd18/documents/BROWNFIELD_ANALYSIS.md |
| CD+Tests | done | .agdf/control/runs/run-ba8f2abe-3824-4feb-8c9d-7b03d8dadd18/documents/CD_TESTS.md |
| CR | done | .agdf/control/runs/run-ba8f2abe-3824-4feb-8c9d-7b03d8dadd18/documents/CODE_REVIEW.md |
| QA | approved | .agdf/control/runs/run-ba8f2abe-3824-4feb-8c9d-7b03d8dadd18/documents/QA_REPORT.md |
| UAT | approved | Approval: UAT · 2026-12-23 · presentation 4f995ab0-5011-4cfa-8214-510e71835460 sha256:05255ec389209fc8b1c71c3e77c8d52b7beacac382517bb4a88f4c015a03acf8 |

## Run Status Card

| Run status | Value |
|---|---|
| Status | Accepted by the user, uncommitted in the working tree of main 20e29bb4 |
| Current gate | OR |
| Allowed now | Record this report |
| Blocked by | None |
| Missing approval | None |
| Next step | Confirm completion of this run and stop |
| Quality outlook | All twelve acceptance criteria are covered on Windows, the tests with symbolic links on Linux. macOS and the complete CI chain are still unverified. |

## Delivered

| Item | Evidence |
|---|---|
| The last page of a revised version names the exact approval reply and can be fetched again | `presentation-delivery.js`; AC-001 and AC-003 |
| Long documents stay readable on every page | `presentation-markdown.js`; AC-002 |
| A refused SD or TP names the missing section or field | `revision-presentation.js`; AC-004 |
| Damaged presentation files no longer block revisions, and new ones are written completely or not at all | `run-presentation.js` and `run-revision.js`; AC-005 and AC-006 |
| A temporary file error during approval can be repeated, a refusal names the next step | `approval-command.js`, `revision-approval.js` and `control-read/fs.js`; AC-007 and AC-008 |
| The preview link works on Windows | `presentation-markdown.js`; AC-009 |
| Transferred files with a byte order mark are understood | `run-text.js` and `report-decision.js`; AC-010 |
| The status card shows that the person has to decide | `packages/control-ui/src/mcp/CompanionCard.tsx`; AC-011 |
| New and extended regression tests | `revision-candidate-test.js`, `preview-presentation-test.js`, `presentation-markdown.test.tsx` and `companion-reading.test.tsx` |
| Updated Copilot payload baseline and host compatibility evidence | `copilot-payload-baseline.json` and `docs/compatibility`; both checks pass |

## Not Delivered / Intentionally Deferred

| Item | Reason | Next owner or gate |
|---|---|---|
| Commit, push, pull request, version bump and release | Not requested; the accepted result is the local working tree | Repository owner on separate instruction |
| Two further links with backslashes on Windows in `run-presentation-render.js` | Excluded by the approved TP | Core maintainers in a separate task |
| Next step line of the Claude terminal companion while a revised version waits | Excluded by the approved TP | Companion maintainers in a separate task |
| Card keeps the turn of the person after a refused reply | AC-011 returns to the ordinary state after every newer event | Repository owner, needs a changed criterion |

## Evidence

The tested state has the digest 8a9125cd9ffba9192e1b89b6baf4c61e5d21251864f6f28002f9dc6e0954af41 (SHA-256 of `git diff HEAD` for `packages`, `plugins` and `scripts` plus the three new files). It was identical before and after the final test round and includes the uncommitted PR #96 fixes.

| Evidence | Source | Covers | Strength |
|---|---|---|---|
| Regression tests for the nine findings | CD_TESTS.md | AC-001 to AC-011. The tests for the fixed defects fail on the unchanged library and pass with the change. | direct |
| 135 Core and CLI test files, 480 control UI tests and the complete MCP server suite on Windows | `evidence/SUITES-01.md` | AC-012. 132 files pass, three stop only because this account cannot create symbolic links. | direct |
| Linux run in WSL with the same source | `evidence/SUITES-01.md` | The three files with symbolic links and the central new tests pass there. | direct |
| Independent review of the implementation | CODE_REVIEW.md | Eight points, three fixed, one refuted, four recorded as limits or follow-ups. The author checked the fixes; the independent reviewer did not see them again. | direct |
| Temporary file errors | CD_TESTS.md | AC-007 through injected errors, not on real hardware | indirect |

## Missing Evidence

| Missing evidence | Impact | Required next step |
|---|---|---|
| Complete `verify:ci` chain and pull-request CI | warn | Run them before a merge |
| macOS and the MCP server suite on Linux | warn | Covered by pull-request CI if a pull request is opened |
| Opening the preview link by hand in Codex and Claude Code | warn | Try it with the next PRD that has a preview |

## Risks And Open Items

| Risk or open item | Impact | Owner or mitigation |
|---|---|---|
| A revised version prepared before the update with a preview link on Windows or an unclosed code block becomes stale | warn | The refusal asks to prepare it again; the previous approval stays effective |
| Tag agdf-v0.33.0 still contains the defects | warn | Repository owner decides on a follow-up release |
| The change shares one working tree with the uncommitted PR #96 fixes | warn | Repository owner decides whether to commit them together |

## Context Graph Impact

- context_graph_impact: none
- context_graph_refs: none
- context_graph_reconciliation: not_applicable
- context_graph_required_action: none
- context_graph_gate_effect: none
- context_graph_evidence: The Brownfield Review found no Context Graph node or source-of-truth entry for presentation delivery or revised documents, and no ownership changed.

## Knowledge Persistence Decision

- memory_target: scope_artifact
- memory_reason: The results concern this change only.
- memory_refs: SD.md, CD_TESTS.md, CODE_REVIEW.md, QA_REPORT.md and the evidence file of this Run

## Next Permissible Step

- next_allowed_action: Confirm completion of this run and stop.
- required_approval: none
- forbidden_until_then: No commit, push, pull request, version bump or release is authorized by this report.

## Approval

OR records the accepted local result. It does not approve later steps.

## AGDF Approval Summary (de; source=en)

- Ergebnis: Alle neun Befunde aus dem Review von PR #89 sind behoben, QA und Nutzerabnahme sind freigegeben.
- Prüfung: Alle zwölf Kriterien sind erfüllt. Unter Windows bestehen 132 von 135 Testdateien für Core und CLI, alle Oberflächentests und die vollständige MCP-Testreihe. Drei Dateien scheitern nur an fehlenden Rechten für symbolische Links und bestehen unter Linux.
- Grenzen: Nicht geprüft sind die vollständige CI-Kette, macOS, die MCP-Testreihe unter Linux und das Öffnen des Vorschau-Links von Hand. Die Korrekturen nach dem unabhängigen Review hat nur der Autor geprüft.
- Risiken: Eine vor dem Update vorbereitete Neufassung mit Vorschau-Link unter Windows oder offenem Codeblock muss neu vorbereitet werden. Die veröffentlichte Version 0.33.0 enthält die Fehler weiterhin.
- Nächster Schritt: Den Lauf abschließen. Die Änderung liegt lokal vor und ist nicht committet.
