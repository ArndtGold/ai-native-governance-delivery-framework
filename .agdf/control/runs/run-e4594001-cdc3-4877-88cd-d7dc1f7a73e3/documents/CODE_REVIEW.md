# Code Review: Fix PR 89 review findings in gate revision approval

## Scope

- run_id: run-e4594001-cdc3-4877-88cd-d7dc1f7a73e3
- base: PR 89 head `e8d43c84` on branch `codex/companion-revision-approval`
- reviewed diff: `packages/core/lib/control-state/{revision-approval,run-revision,presentation-delivery,run-owned-outputs,run-step-transaction,run-presentation,approval-command,document-version}.js`, the three Core tests `expanded-source-revision-test.js`, `presentation-delivery-test.js`, `run-owned-output-recovery-test.js`, `plugins/agdf/meta/copilot-payload-baseline.json` and the regenerated compatibility evidence (`docs/compatibility/`, one referenced observation)
- reviewer: coding agent (Claude Code); read of the complete diff and of every changed function in context

## Correctness Per Finding

| Finding | Change | Review result |
|---|---|---|
| 1 Replacement approval with whitespace | `confirmation_digest` and the simulated approval evidence use `'Approval: ' + gate` after `validateGateApprovalResponse` accepted the trimmed reply | Matches `run-source-revisions.js` validation and the ordinary path; the raw reply stays in the request digest only |
| 2 Pending card stales the candidate | `collectRunRevisionClosure` keeps archiving every presentation, but records which files only belong to ordinary cards of the current revision; `bindingDigest` excludes exactly those; the candidate preview digest uses `candidateBasisDigest` | Archive contents, `archive_digest`, the schema 4 preview digest and `validateRevisionHistory` are unchanged; files shared with settled sources stay in the binding; revision changes still fail through `stale_revision` |
| 3 CRLF/BOM counted as changes | `compareRevisionLines` receives `canonicalRunText` of both sides | Line numbers are preserved (normalisation removes no line); the PR test now reconstructs the canonical candidate |
| 4 Chat pages split lines | `candidatePageEnd` ends a page after the last newline in the 8192-byte window, else on a UTF-8 boundary; the resolution capacity uses `candidatePageCount` | Any two consecutive pages cover more than 8189 bytes, so `2 * ceil(n / 8189) + 1` bounds the count; joined pages equal the document bytes |
| 5 Changed route blocks silently | Blocked prerequisite rows carry `reason` and `recovery`; `next_action` names them | No new state or route; the recovery points to existing operations (`source_revision.preview`/`apply`, which reset routing in `revisedRun`) |
| 6 Legacy journal with BOM | `ownedOutputUnchanged` accepts a file that differs from a BOM-less `old` only by a leading BOM, in both rollback checks, and leaves it untouched | Committed-path and publish checks stay exact; seals are canonical and BOM-agnostic, so the tolerance does not hide a content change |
| 7 Missing version for CRLF/BOM | Presentations resolve the canonical digest of the same unchanged artefact file (`presentedDocumentVersionFields`); approvals use the decided source digest from `material_sources` | Falls back to the previous behaviour when the file changed or no source is recorded |

## Normalized Findings

| finding | severity | gap_status | action |
|---|---|---|---|
| Literal U+FEFF characters were first written into code and tests instead of its JavaScript escape sequence | minor | resolved | none |
| `readPresentationDocument` (model-facing document reader) still pages at 8192 bytes without line boundaries; it is not chat delivery to the user and keeps its cursor contract | minor | resolved | none |

## Tests

- Each of the seven regressions fails on `e8d43c84` (four baseline variants of `expanded-source-revision-test.js`, plus `presentation-delivery-test.js` and `run-owned-output-recovery-test.js`) and passes with the fixes.
- Passed with the fixes: Core `expanded-source-revision-test.js` (22 phase/source cells and the new regressions), `presentation-delivery-test.js`, `run-owned-output-recovery-test.js`, `test:run-step-transaction`, `test:companion-run-view`, `early-ur-revision-test.js`, `run-source-revisions-test.js`, `test:expanded-source-revision`, `test:run-revision` except one file named below, `test:run-command-flow` except the same environment failures, MCP `revision-command`, `late-source-revision`, `companion-journal` and `expanded-source-revision` STDIO tests, and `compatibility:check`.
- Environment limit: `project-initialization-test.js` (two cases) and `history-read-bounds-test.js` cannot create symlinks on this Windows host (EPERM) and fail identically on e8d43c84; they do not touch the changed code.

## Decision

- decision: pass
