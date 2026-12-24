# TP Review: Fix review findings from PR #89 in revision presentation, approval and companion status

Gate: QA
Type: TP Review
run_id: run-ba8f2abe-3824-4feb-8c9d-7b03d8dadd18
Reviewer: Claude (agent)
reviewed_at: 2026-12-22

## Task Coverage

| task_id | Status | Evidence |
|---|---|---|
| T-001 | fulfilled | `presentation-markdown.js`; `presentation-markdown.test.tsx` with react-markdown and remark-gfm, fixed and seeded documents, link helper for Windows, network share, macOS and Linux paths |
| T-002 | fulfilled | `presentation-delivery.js`; closing text for four gates in two languages, page completion and repeated pages in `revision-candidate-test.js` |
| T-003 | fulfilled | `revision-presentation.js`, `run-presentation.js`; refusal text for SD and TP, open code block, both preview links in `preview-presentation-test.js` |
| T-004 | fulfilled | `run-presentation.js`, `run-revision.js`; damaged records, interruption at every publication stage, failed read of another record |
| T-005 | fulfilled | `approval-command.js`, `revision-approval.js`, `control-read/fs.js`, `run-state-edits.js`; six files with `EBUSY`, the UR at every read until the write, and three refusals |
| T-006 | fulfilled | `run-text.js` and its six users; report, QA report, proposal and document with a byte order mark in one call and in parts |
| T-007 | fulfilled | `CompanionCard.tsx`; waiting state, seven ways back, priority over blocked step and other gate, not after completion |
| T-008 | fulfilled | Two new and two extended test files, registration in `test:run-revision` and in the CI duration baseline; every new regression assertion fails on the unchanged library |
| T-009 | fulfilled | Build, payload baseline 5031283 bytes with reason, compatibility evidence renewed after reported drift, complete test round in `evidence/SUITES-01.md` |

## Scenario Coverage

| scenario_id | criterion_id | Result |
|---|---|---|
| SCN-001 | AC-001 | pass |
| SCN-002 | AC-002 | pass |
| SCN-003 | AC-002 | pass |
| SCN-004 | AC-003 | pass |
| SCN-005 | AC-004 | pass |
| SCN-006 | AC-005 | pass |
| SCN-007 | AC-005 | pass |
| SCN-008 | AC-006 | pass |
| SCN-009 | AC-007 | pass |
| SCN-010 | AC-008 | pass |
| SCN-011 | AC-009 | pass; opening the link by hand in Codex and Claude Code is not verified |
| SCN-012 | AC-010 | pass |
| SCN-013 | AC-011 | pass |
| SCN-014 | AC-012 | pass; 132 of 135 Core and CLI test files pass on Windows; the other three stop with `EPERM` because this account cannot create symbolic links, and pass on Linux with the same source. All 12 routes of the MCP server suite, the control UI tests with type check and build, the payload budget and the compatibility check pass (`evidence/SUITES-01.md`) |

UX Intent Fidelity: the PRD declares `ui_ux_impact: low` and no UX Intent Definition was required. The card was also rendered once in Chromium in light and dark mode with the real component: heading, request and exact reply are visible, "Run fortsetzen" is absent, and after the decision the ordinary step returns.

## Normalized Findings

| finding_id | gap_type | routing_target | gap_status | evidence | required_next_step |
|---|---|---|---|---|---|
| TPR-001 | evidence_gap | evidence_obligation | resolved | Three test files need symbolic links, which this Windows account cannot create. They pass on Linux in WSL 2 with the same source: 28 of 28, 1 of 1 and 5 of 5 without a skip (`evidence/SUITES-01.md`). | none |

## Decision

- decision: pass
