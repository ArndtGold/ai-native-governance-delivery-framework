# Clean Implementation Review: Fix review findings from PR #89 in revision presentation, approval and companion status

Gate: QA
Type: Clean Implementation Review
run_id: run-ba8f2abe-3824-4feb-8c9d-7b03d8dadd18
Reviewer: Claude (agent)
reviewed_at: 2026-12-22

## Decision

- decision: pass

## Clean Implementation Review

- primary_solution: Each finding is fixed in the module that owns the behavior. `presentation-delivery.js` owns pages, retry and closing text, `run-presentation.js` owns records and versions, `approval-command.js` and `revision-approval.js` own refusal and repetition, `run-text.js` owns the byte order mark, `CompanionCard.tsx` owns the card. Display-only Markdown handling is the one new module `presentation-markdown.js`; it reads no files and grants nothing.
- evidence: Read the complete library and card diff against the state before this Run on 2026-12-22 and compared it with SDD-001 to SDD-010. Tool inputs, result fields, record formats and file names are unchanged. No locale and no contract text changed.
- fallbacks_retained: A damaged record is skipped only when its content is invalid; every failed system call and a file that changes while it is read are still reported (SDD-005). A block that cannot be repeated on the next page is left as it is, so document text is never altered (SDD-002). The ordinary approval path is unchanged.
- workaround_or_shim_risk: Low. `reportReadFailures` in `control-read/fs.js` remembers the first failed system call for the duration of one synchronous check, because several shared readers turn a failed read into a content reason. It has one caller, the approval of a revised version, and is approved in SDD-006.
- parallel_structure_risk: Low. The closing text reuses the localized hint of the ordinary card, the refusal text reuses `renderApprovalSummaryIssue`, publication reuses `atomicWrite`, and both preview links use one helper. The line scanner repeats rules of a Markdown parser on purpose, because Core has no parser dependency; the control UI test compares it with a real parser.
- brownfield_fit: The tests extend existing files where a suitable flow existed. The new Core test file runs in the existing route `test:run-revision` and has a CI duration entry. The payload baseline has the exact measured size and names the reason.
- missing_evidence: none for the structural assessment. Whether Codex and Claude Code open the preview link is not verified.
- required_next_step: Decide QA on CD+Tests, Code Review, TP Review and this review.
