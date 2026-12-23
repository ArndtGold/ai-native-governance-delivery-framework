# Brownfield Analysis: Fix review findings from PR #89 in revision presentation, approval and companion status

Gate: Brownfield Analysis
Type: Brownfield Analysis
Mode: `pre_implementation`
Status: `done`

## Run

- run_id: run-ba8f2abe-3824-4feb-8c9d-7b03d8dadd18
- related_tp: .agdf/control/runs/run-ba8f2abe-3824-4feb-8c9d-7b03d8dadd18/documents/TP.md
- reviewer: Claude (agent)
- reviewed_at: 2026-12-22
- base: main at 20e29bb4 (contains PR #89 and PR #96) plus the uncommitted corrections of run-50ea0f4f-4d5e-42e6-b99d-c1de367db8ac (nine files). Those files are not changed by this Run except the shared payload baseline.

## Owners And Affected Interfaces

| Owner | Interface touched | Callers checked | Change type |
|---|---|---|---|
| `packages/core/lib/control-state/presentation-markdown.js` | New module with page completion, closing of an open code block and the file link helper | none yet | Additive |
| `packages/core/lib/control-state/presentation-delivery.js` | `deliver` for revised versions; `candidatePageEnd` and `candidatePageCount` unchanged | MCP server and Core services through `createPresentationDelivery` | Behavior: closing text, page display, retry |
| `packages/core/lib/control-state/revision-presentation.js` | `buildRevisionPresentation` text and `inspectCandidate` refusal; signature unchanged | Only `run-presentation.js` | Behavior: closed sections, link form, recovery text |
| `packages/core/lib/control-state/run-presentation.js` | Record publication, `latestCandidatePresentation`, `validateRunPresentation`, `validateRunPresentationRecord` (additional optional `cause`) | `approval-command.js`, `revision-approval.js`, `run-recording.js`, `run-steps.js`, `run-input-resolution.js`, `decision-session.js`, `codex-document-command.js`; all read `reason`, `recovery`, `record` or `digest` only | Behavior and additive field |
| `packages/core/lib/control-state/run-revision.js` | Private `collectRunRevisionClosure` | Only `prepareSourceRevision` | Behavior: invalid records are archived like unreadable ones |
| `packages/core/lib/control-state/approval-command.js`, `revision-approval.js` | Error separation for revised versions; result shape unchanged | `run-command-service.js` maps `retryable_failure` as for ordinary approvals | Behavior |
| `packages/core/lib/control-read/fs.js` | New wrapper around existing read functions; existing exports unchanged | 24 reading modules; no effect without the wrapper | Additive |
| `packages/core/lib/control-state/run-text.js` | New helper that removes only the byte order mark | `run-command-service.js`, `run-steps.js`, `run-presentation-render.js`, `control-evaluation/run-state.js` | Additive |
| `packages/control-ui/src/mcp/CompanionCard.tsx` | Derived display state; no new data field | PIT card in Codex | Behavior |

## Reusable Components

- `decisionCard.chatApprovalHint` in the locale packs already names the exact approval text for the ordinary card.
- `renderApprovalSummaryIssue` already explains a missing or incomplete summary for PRD and UR.
- `atomicWrite` already publishes the delivery receipt `.chat` by rename.
- `collectRunRevisionClosure` already archives unreadable JSON records without interpreting them.
- `createExpandedSourceRevisionFixture` supplies a complete Run for the new regression test; `rows.pages` already stores each delivered page.

## Facts That Confirm The Design

- The stored pages are looked up only after the `selected` branch has answered, so SDD-003 needs an earlier lookup and no new state.
- `validateRunPresentation` rebuilds the revised version and compares it with the stored record. Page completion therefore must not change the stored document, and closing open sections happens before the record is written.
- `run-presentation.js` reads records with native `node:fs`, while most evaluators read through `control-read/fs.js`. Both paths need coverage: `cause` for the first, the wrapper for the second.
- `containedRegularFile` turns every failed `realpath` or `stat` into status `missing`; the wrapper is required to see a temporary error there.
- `validateRevisionHistory` parses the archived proposal again, so the mark has to be removed before the proposal enters the history.

## Regression Risks

- `latestCandidatePresentation` also decides whether a presentation is superseded and whether a document is current. A skipped record must not make an older presentation current again: a damaged newer record of the same document has no readable authority, and its delivery was never confirmed, so the older presentation remains the latest valid one.
- The number of damaged records enters the sequence. It has to give the same value when the presentation is rebuilt for approval; a file that becomes damaged in between leads to `presentation_state_changed` or `revision_preview_stale` and a new preparation.
- The read wrapper must be limited to the synchronous approval check and must not leak into other requests of the same process.
- The closing text of a page must not be part of the digest or of `page_end`.

## Test Impact

- New: `packages/core/test/revision-candidate-test.js` (registered in `test:run-revision`) and `packages/control-ui/test/presentation-markdown.test.tsx`.
- Extended: `presentation-delivery-test.js`, `preview-presentation-test.js`, `run-material-test.js`, `companion-reading.test.tsx`.
- `expanded-source-revision-test.js` and the MCP test of the same name assert that delivered pages contain the candidate text; these assertions must stay valid without change.

## Minimal Safe Implementation Path

1. Add the Markdown module and wire delivery and revision presentation.
2. Harden records and the archive set, then the approval errors.
3. Apply the byte order mark correction and the status card.
4. Add tests, show that they fail on the unchanged library, rebuild and run the suites.

## Decision

- decision: pass

All owners, callers and test seams named in SD version 2 and TP version 1 exist. No additional owner or interface needs approval.
