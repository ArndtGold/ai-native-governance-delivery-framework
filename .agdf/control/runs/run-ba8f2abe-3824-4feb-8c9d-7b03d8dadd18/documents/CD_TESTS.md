# CD+Tests: Fix review findings from PR #89 in revision presentation, approval and companion status

Gate: CD+Tests
Run: run-ba8f2abe-3824-4feb-8c9d-7b03d8dadd18
Base: main 20e29bb4 plus the uncommitted PR #96 fixes of run-50ea0f4f, uncommitted working tree
Environment: Windows 11, Node 22.22.3; supplement on Ubuntu (WSL 2), Node 22.23.5, Git 2.43.0

## Changed Files

| task_id | File | Change |
|---|---|---|
| T-001 | `packages/core/lib/control-state/presentation-markdown.js` (new) | Line scanner for quotes, lists, fenced code and tables; `renderDocumentPage`, `closeOpenFence`, `markdownFilePath` (SDD-002, SDD-007) |
| T-002 | `packages/core/lib/control-state/presentation-delivery.js` | Page completion, localized exact approval reply on the last page, stored page for an identical retry of every page (SDD-001, SDD-002, SDD-003) |
| T-003 | `packages/core/lib/control-state/revision-presentation.js`, `run-presentation.js` | Sections close their open code block, preview links with forward slashes on Windows, explanation of a missing approval summary for SD and TP (SDD-002, SDD-004, SDD-007) |
| T-004 | `packages/core/lib/control-state/run-presentation.js`, `run-revision.js` | Record published by rename under a free final name; damaged records are skipped, reserved and archived unchanged (SDD-005) |
| T-005 | `packages/core/lib/control-read/fs.js`, `run-state-edits.js`, `run-presentation.js`, `revision-approval.js`, `approval-command.js` | Failed reads during the check of a revised version stay repeatable; refusals carry their reason and a recovery text (SDD-006) |
| T-006 | `packages/core/lib/control-state/run-text.js`, `run-command-service.js`, `run-steps.js`, `run-artefact-recording.js`, `run-presentation-render.js`, `packages/core/lib/control-evaluation/run-state.js`, `packages/core/lib/control-evaluation/report-decision.js` | A byte order mark is ignored for evaluation, stored bytes stay exact (SDD-008) |
| T-007 | `packages/control-ui/src/mcp/CompanionCard.tsx` | "Du bist dran" with the exact approval text while a delivered revised version waits (SDD-009) |
| T-008 | `packages/core/test/revision-candidate-test.js` (new), `packages/control-ui/test/presentation-markdown.test.tsx` (new), `packages/core/test/preview-presentation-test.js`, `packages/control-ui/test/companion-reading.test.tsx`, `packages/cli/package.json`, `scripts/ci-duration-baseline.json` | Regression tests, registration in `test:run-revision` and CI duration entry |
| T-009 | `plugins/agdf/meta/copilot-payload-baseline.json`, `docs/compatibility/`, `evals/host-compatibility/` | Payload baseline 5012046 to 5031283 bytes and 467 to 468 files with a reason naming this Run; compatibility evidence renewed because its check reported drift (SDD-010) |

`run-state-edits.js`, `run-artefact-recording.js` and `report-decision.js` are not named in the Brownfield Scope of the TP. Each change is one or two lines of the approved decisions: the shared Run reader reports a failed read (SDD-006), and reports are evaluated without the mark when they are recorded and when they are read later (SDD-008).

## Scenario Results

| scenario_id | Command | Result |
|---|---|---|
| SCN-001 | `node --test packages/core/test/revision-candidate-test.js` | pass; four gates in German and English |
| SCN-002 | same | pass; diff, source code and table over several pages, document parts joined equal the stored bytes, open code block does not swallow the effects of approval |
| SCN-003 | `npm --prefix packages/control-ui test` | pass; 13 fixed documents at every page break and 500 seeded documents with react-markdown and remark-gfm. Indented code outside a list is left out of the seeded documents |
| SCN-004 | `revision-candidate-test.js`, `presentation-delivery-test.js` | pass; first, middle and last page repeated unchanged including the approval call, changed content refused, ordinary card unchanged |
| SCN-005 | `revision-candidate-test.js` | pass; SD and TP, missing section and missing field |
| SCN-006 | same | pass; empty, truncated and invalid records of the same and of another gate, higher version, damaged files unchanged also in the archive |
| SCN-007 | same | pass; a system error on another record is reported and nothing changes |
| SCN-008 | same | pass; process ended at every publication stage, record absent or complete, same operation succeeds |
| SCN-009 | same | pass; `EBUSY` for record, prepared material, proof of delivery, approved document, dependent document and folder check; identical command accepted afterwards. A failed read of the UR at every position until the write never leads to an acceptance |
| SCN-010 | same | pass; wrong reply, changed material and outdated version stay `rejected` with reason and next step |
| SCN-011 | `presentation-markdown.test.tsx`, `preview-presentation-test.js` | pass; Windows, network share, macOS and Linux paths; links of the ordinary and the revised PRD resolve to the existing file |
| SCN-012 | `revision-candidate-test.js`, `run-material-test.js` | pass; report, QA report, proposal and document, in one call and in parts, stored and shown bytes exact |
| SCN-013 | `companion-reading.test.tsx` | pass; waiting state and seven ways back, priority over a blocked step and another gate, not after completion |
| SCN-014 | all suites of the TP after the build | pass; 132 of 135 Core and CLI test files pass on Windows; the other three stop with `EPERM` because this account cannot create symbolic links, and pass on Linux with the same source. All 12 routes of the MCP server suite, the control UI tests with type check and build, the payload budget and the compatibility check pass. Details per file in `evidence/SUITES-01.md` |

## Regression Proof

The new tests were run against a comparison copy with the unchanged library (state before this Run):

- `revision-candidate-test.js`: 13 of 15 tests fail there. The two that pass describe behavior that must not change: two readable records with the same sequence are refused, and a failed read of an earlier version is reported.
- `companion-reading.test.tsx`: the three waiting cases fail there; the case after completion passes as intended.
- `presentation-markdown.test.tsx` tests the new module, which does not exist in the old library. It contains one counter-check: the same cut document without completion is not readable.
- `preview-presentation-test.js`: the link checks of the ordinary and of the revised PRD both fail there; the second one was run alone in a temporary copy of the test.

## Known Environment Gaps

- This Windows account cannot create symbolic links. `project-initialization-test.js`, `history-read-bounds-test.js` and `cockpit-draft-check-test.js` stop there with `EPERM` and pass on Linux with the same source. Some other files skip only their symbolic link assertions with a visible message.
- The routes of the TP were run file by file in several processes instead of the npm commands, because the npm chain stops at the first file with `EPERM`. The set of files is the same.
- Performance limits of the MCP server passed with cold p95 2480.9 ms of 2500 ms and warm p95 751.7 ms of 1000 ms. The distance to the cold limit is small on this machine, also without this change.
- Opening the preview link by hand in Codex and Claude Code, macOS, the MCP server suite on Linux and pull-request CI were not run.
- File errors are simulated.

The tested state has the digest 8a9125cd9ffba9192e1b89b6baf4c61e5d21251864f6f28002f9dc6e0954af41 (SHA-256 of `git diff HEAD` for `packages`, `plugins` and `scripts` plus the three new files). It was identical before and after the final test round and includes the uncommitted PR #96 fixes.

## Decision

- decision: pass
