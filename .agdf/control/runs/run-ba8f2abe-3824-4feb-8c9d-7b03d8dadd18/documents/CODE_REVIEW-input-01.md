# Code Review: Fix review findings from PR #89 in revision presentation, approval and companion status

Gate: CR
Type: Code Review
run_id: run-ba8f2abe-3824-4feb-8c9d-7b03d8dadd18
Reviewer: Claude (agent) plus an independent second reviewer (separate read-only agent instance, briefed with goals and approved limits but not with the author's reasoning)
reviewed_at: 2026-12-22

## Scope

Uncommitted working-tree diff against the state before this Run (main 20e29bb4 plus the uncommitted PR #96 fixes):

- `packages/core/lib/control-state/presentation-markdown.js` (new), `presentation-delivery.js`, `revision-presentation.js`, `run-presentation.js`, `run-presentation-render.js`, `run-revision.js`, `approval-command.js`, `revision-approval.js`, `run-command-service.js`, `run-steps.js`, `run-artefact-recording.js`, `run-state-edits.js`, `run-text.js`
- `packages/core/lib/control-read/fs.js`, `packages/core/lib/control-evaluation/run-state.js`, `packages/core/lib/control-evaluation/report-decision.js`
- `packages/control-ui/src/mcp/CompanionCard.tsx`
- Tests, test route, CI duration entry and payload baseline as listed in CD+Tests

The PR #96 fixes in the same working tree were reviewed in run-50ea0f4f and are unchanged.

## Review Summary

The change implements SDD-001 to SDD-010 without a new tool input, result field, record version or file name. The previous approval stays effective until the decision, no damaged record gains any effect, and document bytes are never changed for display. The independent reviewer found no critical defect and no way to approve a version that was not shown. It reported eight points. CR-001 to CR-003 were fixed in this Run and verified by the author; the second reviewer did not look at these fixes again. One point was refuted (CR-004), the others are listed as accepted limits or follow-ups.

## Normalized Findings

| finding_id | gap_type | routing_target | gap_status | evidence | required_next_step |
|---|---|---|---|---|---|
| CR-001 | implementation_gap | CD+Tests | resolved | A transferred QA report with a byte order mark was accepted, but later readers did not find its result and the gate check stayed blocked. The mark is now removed in `reportLines`, the one line reader behind `readReportDecision` and `readAuthoredContent`. Test `a byte order mark does not hide the result of a QA report from later readers` passes. | none |
| CR-002 | implementation_gap | CD+Tests | resolved | A failed read that a reader answered with a default was dropped when the approval check still succeeded, so the receipt could store a wrong next step. `reportReadFailures` now reports the read failure in that case too. Test `no approval rests on a read that failed` fails one read at every position until the write and gets no acceptance. | none |
| CR-003 | implementation_gap | CD+Tests | resolved | The refusal of a revised SD or TP named only the path of the approved document, which must not be edited. The text now starts with the label of the proposed version and its gate. Test `a refused version names the section and field that is missing` checks it. | none |
| CR-004 | evidence_gap | evidence_obligation | resolved | The reviewer expected a second approval request event after a repeated last page. `reserveApprovalRequest` in `companion/journal.js` accepts one event for the same Run revision, presentation and operation, so no second line is written. The probe had called only the event builder. | none |

## Accepted Residual Risk

- After a refused reply the newest event is the refusal, so the card returns to the ordinary step although the revised version still waits. AC-011 and SDD-009 define this for every newer event. The refusal in Chat names the exact reply.
- A record that becomes damaged after a revised version was shown, but before the decision, makes that version stale. The refusal is safe and asks to prepare it again.
- The byte order mark of a document stays in the shown text, so its title appears as plain text. The reviewer suggested to leave it out for display, but `expanded-source-revision-test.js` requires that a version is shown exactly as it will be stored; a trial change failed there and was taken back.
- A presentation record above the archive size limit still blocks a revision, as before.
- Indented code that loses its list at a page break, an unclosed block inside a list item and a table header alone at a page end are shown differently from the full document. They never swallow the following text.

## Follow-up Candidates Outside This Run's Approved Scope

- Two links in `run-presentation-render.js` (ordinary review card and its linked version) still contain backslashes on Windows. TP section 5 excludes them.
- The next-step line of the Claude terminal companion does not know the waiting revised version. TP section 5 excludes it.
- A temporary error of the folder check before the Run lock is a final refusal. This is shared behavior of all approvals and existed before PR #89.
- The card could keep the turn of the person after a refused reply. This needs a changed AC-011.

## Verification Of The Review

- Page completion: compared with a Markdown parser in 48,945 generated documents of the author and 9,000 of the reviewer; the closing question stayed readable in all of them and the document part was never changed.
- Refusal and repetition: a failed read of the UR at every position until the write, and six other files at their first own read, give a repeatable result or the shared `recovery_required`; the identical command succeeds afterwards.
- Damaged records: 19 kinds of damage did not block a new version, and an older version did not become approvable when the newest record was damaged (probe of the reviewer).
- Every new regression assertion was run against the unchanged library; see CD+Tests.
- Suites after the final change: see CD+Tests.

## Decision

- decision: pass
