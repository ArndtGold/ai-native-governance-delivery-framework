# UR: Fix review findings from PR #89 in revision presentation, approval and companion status

Status: draft
Gate: UR
Gate approval: open
Requirements clarification: complete
Preview requirement: none
Date: 2026-12-22
Owner: Maintainer

## 1. Problem

PR #89 (merged into main as 879fee49 and part of 0.33.0) lets a person revise an approved UR, PRD, SD or TP with one decision on the final version. A code review of that change found nine defects. All affected lines are still present on main. They hit the person who has to decide on a revised document, or the author who prepares it.

Delivery and decision in Chat:

1. The closing question of a revised version names no valid answer. `presentation-delivery.js` asks only whether to approve or continue editing, but only the exact text `Approval: <Gate>` is accepted. A person who answers "Freigeben" is refused.
2. `candidatePageEnd` cuts pages after 8192 bytes at a line end, also inside a fenced diff block or a table. On the next page the consequences of the approval and the closing question can be displayed as code.
3. The last page cannot be fetched again. If its response is lost, the identical retry returns an empty text, although the version already counts as delivered.

Preparation and approval:

4. When a revised SD or TP lacks the approval summary in the chat language, preparation fails with `revision_candidate_not_ready` and an empty recovery text. The author does not learn which section or field is missing.
5. One incomplete `.json` file in the `presentations` folder of a Run blocks every later revised version of that Run. The file is written directly, so an interruption can leave it half written, and `latestCandidatePresentation` stops at the first unreadable file.
6. When the approval of a revised version fails, the `catch` branch in `approval-command.js` drops the recovery text and reports temporary file errors as a final rejection, including a local path.
7. On Windows the link to the checked preview is broken. The path is written with backslashes into a Markdown link target, and Markdown reads `\.` as an escaped dot. The ordinary PRD card in `run-presentation.js` uses the same construction.

Material and status card:

8. A file that is transferred in parts and starts with a byte order mark is no longer understood. The mark now stays in the text, but the revision proposal goes unchanged into `JSON.parse`, and the report reader does not recognize a title line with the mark. Before PR #89 this worked.
9. While a revised version waits for a decision, the companion status card says that Codex is next and offers to continue the Run. The person is led to continue work on the old version, which the later approval invalidates.

## 2. Goal

A person can read a revised document completely, knows exactly how to approve it, and gets the same guidance from Chat and status card. An author learns why a revised version cannot be prepared or approved, and an interruption or a temporary file error does not block the Run or cost an approval that was already given.

## Affected Users

- Decision makers who approve a revised UR, PRD, SD or TP in Codex or Claude Code.
- Authors and agents that prepare revised versions, especially with different document and chat languages.
- Users on Windows, because of preview links, locked files and files with a byte order mark.
- Users of the companion status card.

## 3. Scope

- Closing question: name the exact approval text for the presented gate, from the existing localized hint.
- Page breaks: every delivered page is readable Markdown on its own. No code block or table is left open or continued without its opening. The concatenated content stays complete and in order.
- Repeated delivery: an identical retry of any delivered page, including the last one, returns the same content and the same approval call.
- Preparation refusal: state the document, the reason and the expected section or field for a revised SD or TP, as the PRD check already does.
- Presentation records: publish the record file atomically, and keep an unreadable older record from blocking new revised versions. Version numbers and sequence must stay unambiguous.
- Approval errors: a content-related refusal carries its recovery text. A temporary error before anything was written is reported as retryable, without a raw local path as the reason.
- Preview link: emit a link target that works on Windows, macOS and Linux, in the revised version and in the ordinary PRD card.
- Byte order mark: evaluate proposals and reports without the mark, and keep the stored document bytes unchanged.
- Status card: while a revised version of the current Run revision waits for a decision, show that the person is next, name the approval text and do not offer to continue the Run.
- Regression tests for each of the nine cases in the existing suites, plus derived files that the repository requires after such a change.

## 4. Non-Goals

- No change to the rules of who may approve what, to the exact approval text or to the invalidation of later approvals.
- No new record schema version, tool, command or gate.
- No redesign of the status card and no change to figures, sounds or menu.
- No repair of already damaged presentation files and no deletion of files whose origin is unclear.
- No change to the uncommitted fixes for PR #96 beyond shared derived files.
- No version bump, release, commit, push or pull request without a separate explicit request.

## 5. Acceptance Signals

- The last page of a revised version contains `Approval: <Gate>` for the presented gate, in German and English.
- For a document whose diff block, source code block and table each exceed one page, every page parses with closed code blocks, a continued table repeats its header, and the closing question is ordinary text.
- An identical retry of the last page returns the same text and approval call. A retry with changed content is still refused.
- Preparing a revised SD and TP without the localized summary names the missing heading and the reason.
- With an empty or truncated `.json` of another presentation in the folder, a revised version can be prepared and gets a unique version number. An interruption while writing leaves no half-written `.json`.
- A simulated temporary read error during approval yields a retryable result and the identical command succeeds afterwards. A content-related refusal still yields `rejected`, now with a recovery text.
- A preview path with a folder that starts with a dot resolves to the existing file after Markdown parsing, on Windows and POSIX paths.
- A proposal and a report with a byte order mark, transferred in parts, are accepted. The stored document keeps its exact bytes.
- The status card shows the person as next with the approval text for a waiting revised version, and returns to the ordinary state after the decision or a newer Run revision.
- The existing Core, MCP server, control UI and CLI suites pass, apart from tests that this Windows account cannot run because it may not create symbolic links. Those run on Linux.

## 6. Existing Source Of Truth

- `packages/core/lib/control-state/presentation-delivery.js`, `revision-presentation.js`, `run-presentation.js`, `run-presentation-render.js`, `approval-command.js`, `revision-approval.js`.
- `packages/core/lib/control-state/run-material.js`, `run-revision.js`, `run-steps.js`, `run-text.js` and `packages/core/lib/control-evaluation/report-decision.js`.
- `packages/control-ui/src/mcp/CompanionCard.tsx` and the companion events in `packages/core/lib/companion/`.
- `plugins/agdf/meta/agdf-interaction-locales.json` for localized text.
- `packages/core/test/expanded-source-revision-test.js` and the existing presentation, material, approval and companion tests.
- Merge commit 879fee49 for the intended behavior of PR #89.

## 7. Risks And Unknowns

- Page boundaries are part of the delivery contract: `page_start`, `page_end` and `document_digest` refer to the stored document. Added closing and opening lines must not be counted as document content.
- An unreadable older record could hide a version number that was already used. The design must state how a unique number and sequence are kept.
- Which errors count as content-related refusals and which as temporary must be derived from the existing reason codes, not from message text.
- How Claude Code and Codex open local link targets is not proven for every host. The design must choose a form that Markdown parses correctly and state what stays unverified.
- The status card may only use evidence that it already receives. Whether `approval_requested` with `source_revision` is enough must be confirmed during analysis.
- Changes in Core, control UI and locales can require regenerated files and payload baselines, which the PR #96 fixes in the same working tree already changed.

## 8. Next Step

Review this UR and approve only with:

`Approval: UR`

After approval, Brownfield Review and Mode/Slice routing decide the delivery path.

## AGDF Approval Summary (de; source=en)

- Problem: Der Review von PR #89 hat neun Fehler rund um überarbeitete, bereits freigegebene Dokumente gefunden. Im Chat nennt die Schlussfrage die gültige Antwort nicht, lange Vorlagen werden mitten in Codeblöcken oder Tabellen geteilt, und die letzte Seite lässt sich nicht erneut abrufen. Beim Vorbereiten und Freigeben fehlen Gründe und Hinweise, eine halb geschriebene Datei sperrt alle weiteren Neufassungen, und vorübergehende Dateifehler wirken wie eine Ablehnung. Unter Windows ist der Link zur Vorschau defekt, Dateien mit Byte-Order-Mark werden nicht mehr gelesen, und die Statuskarte nennt Codex, obwohl die Person entscheiden muss.
- Ziel: Wer eine Neufassung freigibt, kann sie vollständig lesen und weiß genau, wie die Freigabe lautet. Wer sie vorbereitet, erfährt den Grund einer Ablehnung. Unterbrechungen und kurze Dateifehler blockieren weder den Run noch eine schon erteilte Freigabe.
- Betroffene: Personen, die Neufassungen in Codex oder Claude Code freigeben, Autoren solcher Fassungen, Nutzer unter Windows und Nutzer der Statuskarte im Begleiter.
- Umfang: Korrektur aller neun Befunde, dazu dieselbe Link-Korrektur in der gewöhnlichen PRD-Karte, ein Regressionstest je Befund und die nötigen abgeleiteten Dateien.
- Nicht enthalten: Andere Freigaberegeln oder ein anderer Freigabetext, neue Datenformate oder Befehle, eine Neugestaltung der Statuskarte, die Reparatur bereits beschädigter Dateien sowie Version, Release, Commit oder Push.
- Abnahmesignale: Die letzte Seite nennt `Approval: <Gate>`, jede Seite ist für sich lesbar, und eine Wiederholung liefert denselben Inhalt. Ablehnungen nennen Abschnitt und Grund, eine defekte Altdatei stört nicht mehr, und ein kurzer Dateifehler ist wiederholbar. Der Vorschau-Link zeigt auf die vorhandene Datei, Dateien mit Byte-Order-Mark werden angenommen, und die Statuskarte fordert die Person zur Entscheidung auf.
- Quellen: Zustellung, Vorlage und Freigabe in `packages/core/lib/control-state`, die Berichtsauswertung, `CompanionCard.tsx`, die Sprachtexte und die bestehenden Tests.
- Risiken: Seitengrenzen gehören zum Zustellvertrag und dürfen das gespeicherte Dokument nicht verändern. Trotz einer unlesbaren Altdatei müssen Fassungsnummern eindeutig bleiben. Wie die Programme lokale Links öffnen, ist nicht für jede Umgebung belegt.
- Nächster Schritt: Freigabe mit `Approval: UR`, danach Brownfield Review und Wahl des Lieferwegs.
