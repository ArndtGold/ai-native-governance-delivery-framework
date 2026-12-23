# SD: Fix review findings from PR #89 in revision presentation, approval and companion status

Status: draft
Gate: SD
Gate approval: open
Based on: PRD
Date: 2026-12-22
Owner: Maintainer
Traceability contract: criteria-chain-v1
Design Decisions contract: sd-decisions-v1

## 1. Solution Overview

All corrections stay inside the existing owners. Record formats, tool schemas, reason codes and page positions do not change. The nine findings fall into four groups:

- **Reading a revised version** (SDD-001 to SDD-003, SDD-007): the last page carries the existing localized approval hint, each page is completed for display by a small Markdown line scanner, an identical retry returns the stored page, and preview links use a form that Markdown keeps intact.
- **Preparing a revised version** (SDD-004, SDD-005, SDD-008): a refusal reuses the existing explanation of the approval summary, the presentation record is published by rename, damaged records are skipped while their version number stays reserved, and a byte order mark is ignored for evaluation only.
- **Approving a revised version** (SDD-006): content refusals and temporary file errors are separated by one rule.
- **Watching the Run** (SDD-009): the status card derives one additional state from the event that it already reads.

Facts checked before design: the candidate presentation is one stored document that contains the proposed document, the changes as diff blocks and the effects of approval; delivery cuts it at line ends into parts of at most 8192 bytes. `approval_requested` with `source_revision` is written only after the last page was delivered. The exact bytes of a transferred proposal are archived and parsed again when the history is validated, so a proposal has to be stored without a byte order mark, as before PR #89.

## 2. Ownership And Source Of Truth

- `packages/core/lib/control-state/presentation-delivery.js` owns page delivery, retry and the closing text.
- `packages/core/lib/control-state/presentation-markdown.js` is new and owns display-only Markdown handling: line scanner, page completion and file links. It reads no files and grants nothing.
- `packages/core/lib/control-state/revision-presentation.js` owns the content of a revised version and its readiness check.
- `packages/core/lib/control-state/run-presentation.js` owns presentation records, their publication and the version numbers of revisions.
- `packages/core/lib/control-state/run-revision.js` owns the archive set of a revision.
- `packages/core/lib/control-state/approval-command.js` and `revision-approval.js` own the approval of a revised version.
- `packages/core/lib/control-read/fs.js` owns the shared read functions.
- `packages/core/lib/control-state/run-command-service.js` and `run-steps.js` own the handover of transferred material to evaluation.
- `packages/control-ui/src/mcp/CompanionCard.tsx` owns the status card.
- `plugins/agdf/meta/copilot-payload-baseline.json` owns the Copilot payload budget.

## 3. Architecture Decisions

- SDD-001: The last page keeps its short question and appends the localized text `decisionCard.chatApprovalHint` with the presented gate, which the ordinary card already uses; earlier pages get neither; rationale: one existing text names the exact reply and says how to ask for changes, so no new locale entry is needed; consequence: the hint follows the presentation language and falls back to English like the ordinary card.
- SDD-002: Page boundaries, `page_start`, `page_end`, page count and digest stay as they are; `presentation-markdown.js` adds display-only lines around the unchanged document part. A line scanner follows CommonMark for fenced code (backticks and tildes, opening indentation up to three columns inside its list item, quote prefix, end of a list item or quote closes the block) and GFM for tables (header row plus delimiter row with the same number of cells). At the start of a page an open code block is reopened with its original quote prefix, indentation, fence and language, and a continued table repeats header and delimiter row, or only the header when the page begins with the delimiter row. The closing line is not derived from the document state but from scanning the completed page itself, on every page and before the closing text is appended. A code block whose opening line is indented by four or more columns is not reopened, because its lines already appear as indented code; a table header of more than 2048 bytes is not repeated. `buildRevisionPresentation` additionally ends a code block that the proposed document or a free text leaves open before it adds the next section; rationale: scanning the finished page makes "no open code block and no swallowed closing text" true by construction, also for unusual documents, while the document range stays exact; consequence: a page can be slightly longer than 8192 bytes, a page may begin with an empty code block when only the closing fence was left, and raw HTML blocks are not completed.
- SDD-003: For a revised version, delivery looks up the stored page for the requested start position before it answers "already delivered"; same operation and same request digest return the stored page, including the approval call of the last page, after the normal checks of target, Run revision, seal and presentation; all other answers stay as they are: different content under the same operation is refused, a new operation after the last page gets the empty historical answer, and ordinary cards keep their behavior; rationale: the page was stored already, only the order of the checks hid it; consequence: a retry after the decision is refused because the Run revision has changed.
- SDD-004: When a readiness check of a revised SD or TP fails with `reason` and `required_heading`, `inspectCandidate` returns the text of `renderApprovalSummaryIssue` with the path of the document; other checks keep their list of open items; an empty text is never passed on, so the general recovery text applies; rationale: the PRD check already explains the same failure with this function; consequence: refusals for SD and TP name document, reason and expected heading or field in the chat language.
- SDD-005: The presentation record is published with the existing `atomicWrite` (temporary file and rename) after checking under the Run lock that its final name is free. When revisions are counted, a record of another presentation that can be read but is not a valid record (empty, truncated, invalid JSON, invalid structure or digest, no regular file) is skipped and left untouched; every error of the file system and a file that changes while it is read are still reported. Skipped records stay reserved: the new document version is higher than every readable version and every version named in the first line of the stored document beside a skipped record of the same gate (at most six digits), and the internal sequence is the highest readable sequence plus the number of skipped records of the same or an unknown gate plus one. Two valid records with the same sequence are still refused. The archive set of a revision keeps skipped records byte for byte, as it already does for unreadable JSON; rationale: a damaged record has no authority, but its version may have been shown to the person; consequence: records that are needed as proof of an existing approval are still checked strictly, and the presentation catalog stays strict because it must not claim completeness.
- SDD-006: One rule separates the errors that occur while the approval of a revised version is checked: an error with a stable reason code (`revision_reason`, or a message that consists of one identifier and carries no system error) is a refusal and stays `rejected` with its reason; everything else goes to the existing outer handler, which reports `retryable_failure` with `write_not_committed` while the Run is unchanged. Refusals carry the recovery text of their cause, or a text that names the exact approval formula, says that the previous approval still applies and asks for a new deliberate reply. Because several readers turn a failed read into a content reason, `control-read/fs.js` gets a small wrapper that remembers the first system error other than "not found" during the check and reports this error instead of the derived refusal; `validateRunPresentationRecord` and `validateRunPresentation` expose such an error as `cause`, and the approval rethrows it; rationale: the caller must be able to repeat the identical command, and a local path is never a reason code; consequence: the first read of the presentation record gets the same treatment for ordinary approvals, and an unexpected programming error is no longer reported as a refusal.
- SDD-007: `markdownFilePath` writes the path for a Markdown link: forward slashes on Windows, unchanged on macOS and Linux except for escaped backslashes and escaped character references; it also holds the existing check for angle brackets and line breaks. Both preview links use it; rationale: forward slashes are valid Windows paths and survive Markdown, and absolute paths on macOS and Linux keep their present form, which a `file://` address would change; consequence: whether Codex and Claude Code open the link is not proven by the automated test.
- SDD-008: The stored bytes of a transferred document or report stay exact. For evaluation the mark at the beginning is removed: `proposalInput` removes it from a transferred proposal, so parsing, archive and later validation see the same text as before PR #89, and `run-steps.js` evaluates a separate text of the same source while it stores the original content. The readers of the document title in `run-presentation-render.js` and `run-state.js` ignore the mark as well. Only the mark is removed, line endings stay; rationale: later readers of a recorded report also drop the mark but keep line endings, so recording and closeout reach the same result; consequence: digests do not change because they already ignore the mark.
- SDD-009: `CompanionCard` derives `revisionWaiting` when the newest event is `approval_requested` with `source_revision` for the shown Run and revision, the reading is current and confirmed, the Run is not completed and no agent work is observed. In this state the card shows "Du bist dran", asks to read the revised version in Chat and names the exact approval text for the gate of the event; it hides "Run fortsetzen", the next step of the agent, and source or approval text of another gate. The state has priority over an open, blocked or waiting step of the previous version; rationale: the event already proves complete delivery and the same conditions already select the status text; consequence: no new data field and no change to figure, sound or menu.
- SDD-010: Derived files follow the existing chain: the payload budget is measured and raised with a reason that names this Run, integrity data and packages are rebuilt with the existing scripts, and host compatibility evidence is regenerated only if its check reports a difference. No locale text and no contract text changes; rationale: these files are generated proofs of the code; consequence: the payload baseline also contains the uncommitted PR #96 fixes, because both changes are in the same working tree.

## 4. Integration Points

- `agdf_prepare` with `presentation.prepare` and `presentation.deliver`, `agdf_approve`, `agdf_revise` and `agdf_record` keep their inputs and result fields.
- The delivery state is shared by all MCP hosts; a retried last page passes the existing event writer, which already accepts each approval request only once.
- `validateRunPresentation` rebuilds a revised version and compares it with the stored one. A revised version that was prepared before the update and contains a preview link on Windows or an unclosed code block no longer matches and has to be prepared again.
- The PIT card receives events through the existing observation of the control reader.

## 5. Constraints And Compatibility

- The previous approval stays effective until the decision on the new version; no rule about who may approve changes.
- No damaged file is repaired, renamed or deleted. A temporary file left by an interruption is ignored by all readers.
- An existing final record is never overwritten.
- No new runtime dependency; the Markdown parser in the tests comes from the existing development dependencies of the control UI.
- Windows, macOS and Linux use the same code; the link form is the only platform-dependent output.
- The uncommitted PR #96 fixes stay unchanged. Shared files are the payload baseline and possibly `run-command-revision-test.js`.

## 6. Test And Evidence Strategy

Every criterion gets a regression case that fails on the present code. Existing test files are extended where a suitable flow exists; pure functions of the new module get one small test file that is registered in the existing Core test route.

- AC-001, AC-002, AC-003: `presentation-delivery-test.js` for the scanner and page completion with parsed pages, and the candidate flow in `expanded-source-revision-test.js` for text, retry and approval call. Joined document parts are compared with the stored document by using `page_start` and `page_end`.
- AC-004, AC-005, AC-006, AC-007, AC-008: Core flow tests with a revised SD or TP, damaged records of the same and another gate, a process that is ended while the record is written, and a simulated `EBUSY` at different reads.
- AC-009: unit test with Windows and POSIX paths through a Markdown parser, and the PRD flow in `preview-presentation-test.js` against the existing file.
- AC-010: `run-material-test.js` or the revision flow with a proposal and a report with a byte order mark, transferred in one call and in parts.
- AC-011: card tests for the waiting state and each way back.
- AC-012: Core, CLI, control UI and MCP server suites, payload budget and compatibility check.

Gaps: opening a preview link by hand in Codex and Claude Code, and real locks by a virus scanner, are not reproduced. Tests that need symbolic links run on Linux.

## 7. Acceptance Traceability

| criterion_id | design_response | source_of_truth | design_decision_ids | compatibility_risk |
|---|---|---|---|---|
| AC-001 | Existing localized approval hint after the question on the last page | `packages/core/lib/control-state/presentation-delivery.js` | SDD-001 | Low: existing text in both languages |
| AC-002 | Display-only completion of code blocks and tables, closing line derived from the finished page | `packages/core/lib/control-state/presentation-markdown.js` | SDD-002 | Medium: unusual Markdown may be shown less well, but never swallows later text |
| AC-003 | Stored page is returned for the identical request | `packages/core/lib/control-state/presentation-delivery.js` | SDD-003 | Low: other answers unchanged |
| AC-004 | Existing explanation of the approval summary for SD and TP | `packages/core/lib/control-state/revision-presentation.js` | SDD-004 | Low: reason code unchanged |
| AC-005 | Skip and reserve damaged records of other presentations | `packages/core/lib/control-state/run-presentation.js` | SDD-005 | Medium: relaxation is limited to records without authority |
| AC-006 | Publish the record by rename | `packages/core/lib/control-state/run-presentation.js` | SDD-005 | Low: same file name and content |
| AC-007 | System errors go to the outer handler | `packages/core/lib/control-state/approval-command.js` | SDD-006 | Low: existing outcome and reason |
| AC-008 | Refusals keep their reason and gain a next step | `packages/core/lib/control-state/approval-command.js` | SDD-006 | Low: existing reason codes |
| AC-009 | One helper for the link target | `packages/core/lib/control-state/presentation-markdown.js` | SDD-007 | Low: unchanged on macOS and Linux |
| AC-010 | Evaluate without the mark, store exact bytes | `packages/core/lib/control-state/run-command-service.js`, `run-steps.js` | SDD-008 | Low: digests already ignore the mark |
| AC-011 | Additional card state from the existing event | `packages/control-ui/src/mcp/CompanionCard.tsx` | SDD-009 | Low: other states unchanged |
| AC-012 | Existing suites and generated proofs | `scripts/verify-ci.mjs`, `plugins/agdf/meta/copilot-payload-baseline.json` | SDD-010 | Low: baseline grows by the measured size |

## 8. Risks And Open Questions

- The line scanner is not a complete Markdown parser. Code review must check the list and quote cases, and the test compares it with a real parser.
- Skipping damaged records is a relaxation. Code review must check that no record with authority over an existing approval is skipped.
- `run-presentation-render.js` contains two more links to the document file in the former form. They are outside this PRD and stay unchanged; they are a possible follow-up, like the next-step line of the Claude terminal companion.
- The shared read functions are used widely. The new wrapper must have no effect outside the approval check.

## Design Decisions

| Decision | Timing | Status | Resolution | Owner |
|---|---|---|---|---|
| How pages are closed and reopened without changing the document range | before_sd | resolved | Display-only lines; reopening from the document state, closing from the finished page (SDD-002) | Maintainer |
| How version numbers stay unique with damaged records | before_sd | resolved | Skip damaged records and reserve their version from the stored document (SDD-005) | Maintainer |
| Which errors are refusals and which are temporary | before_sd | resolved | Stable reason code without system error is a refusal; everything else is retryable while the Run is unchanged (SDD-006) | Maintainer |
| Which link form is used | before_sd | resolved | Path with forward slashes on Windows, unchanged elsewhere; no `file://` address (SDD-007) | Maintainer |
| Placement of the tests for the new module | later_tp | deferred | Execution detail; TP names the file and its registration in the test routes | Maintainer |

## 9. Next Step

Review this solution design and approve only with:

`Approval: SD`

## AGDF Approval Summary (de; source=en)

- Ziel: Die neun Fehler aus PR #89 in den bestehenden Modulen beheben. Dateiformate, Befehle, Fehlercodes und Seitenpositionen bleiben unverändert, und die bisherige Freigabe gilt weiter bis zur Entscheidung über die neue Fassung.
- Umfang: Zustellung, Aufbau und Speicherung der Neufassung, ihre Freigabe, die Auswertung von Dateien mit Byte-Order-Mark, die Statuskarte in Codex und das Copilot-Budget. Neu ist ein kleines Modul `presentation-markdown.js` für die Seitendarstellung und den Dateilink. Texte in den Sprachdateien ändern sich nicht.
- Entscheidungen: SDD-001 hängt an die letzte Seite den vorhandenen Hinweis mit `Approval: <Gate>` an. SDD-002 ergänzt pro Seite nur Anzeigezeilen: Ein offener Codeblock wird geschlossen und auf der nächsten Seite wieder geöffnet, eine Tabelle wiederholt ihren Kopf. Die Schlusszeile ergibt sich aus der fertigen Seite, daher kann kein Text mehr im Codeblock verschwinden. SDD-003 liefert bei identischer Wiederholung die gespeicherte Seite. SDD-004 nutzt für SD und TP dieselbe Erklärung wie die PRD-Prüfung. SDD-005 schreibt die Präsentationsdatei über Umbenennen, überspringt beschädigte Dateien und hält deren Fassungsnummer frei; Nachweise bestehender Freigaben werden weiter streng geprüft. SDD-006 trennt nach einer Regel: Ein fester Fehlercode ist eine Ablehnung mit nächstem Schritt, ein Dateifehler ist wiederholbar. SDD-007 schreibt Windows-Pfade im Link mit Schrägstrichen. SDD-008 ignoriert das Byte-Order-Mark nur beim Auswerten. SDD-009 zeigt in der Statuskarte „Du bist dran“, auch wenn der Run zugleich einen anderen offenen Schritt hat. SDD-010 aktualisiert die abgeleiteten Dateien.
- AC-001: SDD-001 in `presentation-delivery.js`.
- AC-002: SDD-002 in `presentation-markdown.js`.
- AC-003: SDD-003 in `presentation-delivery.js`.
- AC-004: SDD-004 in `revision-presentation.js`.
- AC-005: SDD-005 in `run-presentation.js`.
- AC-006: SDD-005 in `run-presentation.js`.
- AC-007: SDD-006 in `approval-command.js`.
- AC-008: SDD-006 in `approval-command.js`.
- AC-009: SDD-007 in `presentation-markdown.js`.
- AC-010: SDD-008 in `run-command-service.js` und `run-steps.js`.
- AC-011: SDD-009 in `CompanionCard.tsx`.
- AC-012: SDD-010 und die bestehenden Prüfläufe.
- Risiken: Die Seitendarstellung ist kein vollständiger Markdown-Parser und wird deshalb im Test mit einem echten Parser verglichen. Das Überspringen beschädigter Dateien braucht einen genauen Code-Review. Eine Neufassung, die vor dem Update vorbereitet wurde und unter Windows einen Vorschau-Link enthält, muss neu vorbereitet werden. Ob Codex und Claude Code den Link öffnen, belegt der automatische Test nicht. Zwei weitere Dateilinks derselben Bauart bleiben unverändert.
