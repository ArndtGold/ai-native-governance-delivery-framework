# OR: Fix PR 89 review findings in gate revision approval

Gate: OR
Type: Orchestration Report
Report mode: OR-lite
Status: done

- run_id: run-e4594001-cdc3-4877-88cd-d7dc1f7a73e3

## Result

All seven PR 89 review findings are corrected in the worktree of branch `codex/companion-revision-approval` (base `e8d43c84`), inside the existing Core control-state owners named in the Brownfield Review:

1. Replacement approvals record `digest('Approval: <GATE>')`, so a reply with surrounding whitespace is accepted as on the ordinary path (`revision-approval.js`).
2. A decision card prepared again while a replacement waits no longer stales it: the candidate binding excludes files that only belong to ordinary cards of the current revision, while the archive keeps them (`run-revision.js`).
3. The candidate change list compares canonical text, so CRLF and a byte order mark are no changes (`run-revision.js`).
4. Candidate chat pages end after a complete line; only a line longer than a page is cut on a UTF-8 boundary, and the page capacity follows the new bound (`presentation-delivery.js`).
5. A renewed Brownfield Review with a different Mode/Slice decision reports `revision_route_changed` with a concrete recovery; blocked UX rows carry reasons too (`run-revision.js`).
6. Recovery accepts the earlier journal form whose `old` text lacks a byte order mark the file still has, and leaves that file untouched (`run-owned-outputs.js`, `run-step-transaction.js`).
7. Presentations and approvals report the document version for CRLF and BOM documents via the canonical digest (`document-version.js`, `run-presentation.js`, `approval-command.js`).

The Copilot payload baseline was raised from 4969783 to 4977166 bytes with a rationale naming this run, and the host compatibility evidence was re-recorded (one referenced observation).

## Evidence

- Code Review: `.agdf/control/runs/run-e4594001-cdc3-4877-88cd-d7dc1f7a73e3/documents/CODE_REVIEW.md`, decision pass.
- Regression proof: each of the seven new assertions fails on `e8d43c84` (four baseline variants of `expanded-source-revision-test.js`, `presentation-delivery-test.js`, `run-owned-output-recovery-test.js`) and passes with the fixes.
- Passing suites with the fixes: Core `expanded-source-revision-test.js` (22 cells), `presentation-delivery-test.js`, `run-owned-output-recovery-test.js`, `test:run-step-transaction`, `test:companion-run-view`, `test:expanded-source-revision`, `early-ur-revision-test.js`, `run-source-revisions-test.js`; MCP `revision-command`, `late-source-revision`, `companion-journal`, `expanded-source-revision` (STDIO); `npm run build:prepare`; `npm run compatibility:check`.
- Environment-limited: `project-initialization-test.js` (two cases) and `history-read-bounds-test.js` fail with EPERM on symlink creation on this Windows host, identically on `e8d43c84`.

## Risk

- Low. No record, journal or contract format changed. The legacy BOM tolerance accepts only a file that differs from the recorded text by a leading BOM; seals are BOM-agnostic.
- Not verified here: the full repository CI matrix (`verify:ci`), UI browser tests and native host qualification.
- The changes are not committed or pushed; the remote PR branch may move before integration.

## Next Step

Owner decision on committing the worktree changes on `codex/companion-revision-approval` and on pushing them to PR 89. No VCS action has been taken.
