# PRD: Fix review findings from PR #89 in revision presentation, approval and companion status

Status: draft
Gate: PRD
Gate approval: open
Based on: UR
Date: 2026-12-22
Owner: Maintainer
Traceability contract: criteria-chain-v1

## 1. Product Scope

Correct the nine defects of PR #89 (merge 879fee49) that the approved UR of this Run lists, so that a revised UR, PRD, SD or TP can be read, decided and prepared reliably:

1. The closing text of a revised version names the exact approval text.
2. Every delivered page is readable on its own, also when a code block or table crosses a page.
3. A lost response to the last page can be fetched again.
4. A refused SD or TP revision names the missing section or field.
5. One damaged presentation record no longer blocks later revisions, and an interruption leaves no half-written record.
6. A refusal during approval carries guidance, and a temporary file error is retryable.
7. The link to the checked preview works on Windows, in the revised version and in the ordinary PRD card.
8. A byte order mark no longer prevents the evaluation of proposals and reports.
9. The status card names the person as next while a revised version waits for a decision.

## 2. UX Intent And Success

- ui_ux_impact: low
- ux_intent_definition: not_applicable, because the Brownfield Review classified the impact as low and found no ambiguous intent; existing texts and one existing card state are corrected.
- primary_user_intent: A person who revises an approved document wants to read the complete new version, know how to approve it and not be led to continue work on the old version.
- success_signal: The person reads the last page or the status card and can answer correctly without asking the agent.
- primary_decision_or_action: Approve the shown version with the exact approval text, or ask for changes in Chat. The decision itself is unchanged.

## 3. Working Modes And Effective State

| working_mode | effective_state | visible_state_types | effective_state_authority | primary_state_presentation_owner |
|---|---|---|---|---|
| Read a revised version | Delivered up to a page; complete after the last page | Page text with next page, or last page with approval text | Core presentation delivery | Chat message |
| Prepare a revised version | Prepared, or refused with reason and guidance | Prepared result or refusal | Core presentation store and readiness checks | MCP tool result |
| Approve a revised version | Approved, refused, or not written and retryable | Accepted, rejected with guidance, retryable failure | Core approval command and Run state | MCP tool result |
| Watch the Run | Previous approval effective until the decision; person is next | Person is next with approval text, or ordinary next step | Run state and companion events of the current revision | PIT status card |

## 4. Activation, Blockers, Recovery And Transitions

- activation_and_deactivation: The behavior is active for every revised version after the change ships. No setting and no migration is needed.
- blockers_and_visible_next_actions: A refused preparation or approval names the reason and the next step. A damaged older record is not a blocker for a new revision.
- recovery_paths: An identical retry returns the same page or completes the same approval. A half-finished preparation is resumed with the same operation or replaced by a new one.
- relevant_state_transitions: Revised version delivered to person is next (trigger: last page delivered). Person is next to ordinary state (trigger: decision recorded, newer event of the Run, newer Run revision or observed agent work). Temporary file error to approved (trigger: identical retry; failure: remains retryable).

## 5. Acceptance Criteria

- criterion_id: AC-001
  - working_mode: Read a revised version
  - source_state: Last page of a revised version for UR, PRD, SD or TP, in German or English
  - expected_effective_state: The version counts as delivered and the approval command is offered
  - observable_success: The last page contains `Approval: <Gate>` for the presented gate as ordinary text after the document; no earlier page contains this closing text
  - required_evidence: Automated test over all four gates and both languages
- criterion_id: AC-002
  - working_mode: Read a revised version
  - source_state: A document in which a diff block, a source code block and a table are each longer than one page
  - expected_effective_state: Every page is complete Markdown on its own and the joined document content is unchanged and in order
  - observable_success: Parsed alone, no page leaves a code block open, continued code is shown as code, a continued table repeats its header, and the effects of the approval and the closing text are never inside a code block
  - required_evidence: Automated test that parses every page and compares the joined document bytes with the stored document
- criterion_id: AC-003
  - working_mode: Read a revised version
  - source_state: A page was delivered, including the last one, and its response was lost
  - expected_effective_state: The delivery state is unchanged
  - observable_success: The identical retry returns the same text and, on the last page, the same approval call; a retry with the same operation and changed content is refused as before
  - required_evidence: Automated test for a middle page and the last page
- criterion_id: AC-004
  - working_mode: Prepare a revised version
  - source_state: A revised SD or TP lacks the approval summary in the chat language, or one of its fields is unreadable
  - expected_effective_state: Nothing is prepared and the previous approval stays effective
  - observable_success: The refusal names the document, the reason and the expected heading or field
  - required_evidence: Automated test for SD and TP
- criterion_id: AC-005
  - working_mode: Prepare a revised version
  - source_state: The folder `presentations` holds an empty, truncated or otherwise invalid record of another presentation
  - expected_effective_state: The revised version is prepared with a document version that no readable record and no damaged revision of the same document uses; the damaged file stays untouched
  - observable_success: Preparation, delivery and approval succeed; a temporary read error of a record is still reported and not treated as damage
  - required_evidence: Automated test with damaged records of the same and of another gate
- criterion_id: AC-006
  - working_mode: Prepare a revised version
  - source_state: The process stops while the presentation record is being written
  - expected_effective_state: Either no record or a complete record exists under its final name
  - observable_success: After the interruption no incomplete `.json` exists and the same operation can be repeated
  - required_evidence: Automated interruption test
- criterion_id: AC-007
  - working_mode: Approve a revised version
  - source_state: A file cannot be read for a short time while the approval is checked, before anything is written
  - expected_effective_state: The previous approval stays effective and the given reply is not lost
  - observable_success: The result is retryable, contains no local path as reason, and the identical command succeeds afterwards
  - required_evidence: Automated test with a simulated temporary read error
- criterion_id: AC-008
  - working_mode: Approve a revised version
  - source_state: The approval is refused for a content reason, for example a wrong reply, an outdated proposal or changed material
  - expected_effective_state: The previous approval stays effective
  - observable_success: The result is `rejected` with the existing reason code and a concrete next step
  - required_evidence: Automated test for at least one refusal of each kind
- criterion_id: AC-009
  - working_mode: Read a revised version
  - source_state: A PRD with a checked preview, revised or presented for the first time, in a project under a Windows or POSIX path
  - expected_effective_state: The link target is the existing preview file
  - observable_success: After Markdown parsing the link target equals the path of the existing file, including folders that start with a dot
  - required_evidence: Automated test with Markdown parsing for Windows and POSIX paths
- criterion_id: AC-010
  - working_mode: Prepare a revised version
  - source_state: A revision proposal, a report or a document with a byte order mark is transferred in one call or in parts
  - expected_effective_state: Proposal and report are evaluated as without the mark; the stored document keeps its exact bytes
  - observable_success: The preview of the revision and the recording of a report succeed, and the decision in the report is read
  - required_evidence: Automated test for a proposal and a report with a byte order mark
- criterion_id: AC-011
  - working_mode: Watch the Run
  - source_state: The newest event of the current Run revision is a completely delivered revised version without a decision, and no agent work is observed
  - expected_effective_state: The card shows the person as next
  - visible_feedback: "Du bist dran", a request to read the revised version in Chat and the approval text for the presented document
  - observable_success: The card does not offer to continue the Run and does not name Codex as next; after a decision, a newer event, a newer Run revision or observed agent work it returns to its ordinary state
  - required_evidence: Automated card tests for the waiting state and each return
- criterion_id: AC-012
  - working_mode: Approve a revised version
  - source_state: Repository after all corrections
  - expected_effective_state: Existing behavior outside the nine findings is unchanged
  - observable_success: The existing Core, MCP server, control UI and CLI suites, the payload budget and the compatibility check pass, apart from tests that need symbolic links on this Windows account, which are run on Linux
  - required_evidence: Recorded output of the verification stages

## 6. Non-Goals

- No change to who may approve what, to the approval text or to the invalidation of later approvals.
- No new record version, tool, command or gate, and no new presentation of ordinary cards apart from the preview link.
- No redesign of the status card, figures, sounds or menu. The Claude terminal companion keeps its event line for a revised version; its next-step line is not changed here.
- No repair or deletion of damaged files.
- No change to the uncommitted PR #96 fixes apart from shared derived files.
- No version bump, release, commit, push or pull request.

## 7. Users And Roles

- People who approve revised documents in Codex or Claude Code, and authors and agents who prepare them.
- Users of the PIT status card in Codex.
- The Maintainer owns this PRD and decides acceptance and release.

## 8. Constraints

- Page positions and document digest refer to the stored document. Added closing and opening lines are display text and never part of it.
- No new runtime dependency in Core.
- The previous approval stays effective until the decision on the new version.
- Files with unknown origin are never removed or overwritten.
- Windows, macOS and Linux behave the same.

## 9. Evidence Requirements

- One automated regression test per criterion AC-001 to AC-011 that fails on the current code and passes afterwards.
- Output of the verification stages for AC-012.
- Code review, Task Plan review and structural review before QA.
- Opening a preview link by hand in Codex and Claude Code is not part of the automated evidence and must be stated as not verified if it is not done.

## 10. Risks And Open Questions

- Repeated headers and fence lines make a page slightly longer than its document part. The limit of 8192 bytes applies to the document part.
- Nested code blocks inside deeply indented lists cannot be reopened without changing the document. They must stay readable and must not swallow later text.
- A damaged record that was already shown completely can no longer be approved itself; a new version is prepared instead.

## Approval Decisions

| Decision | Timing | Status | Resolution | Owner |
|---|---|---|---|---|
| When the status card returns to its ordinary state | before_prd | resolved | After the decision, a newer event of the Run, a newer Run revision or observed agent work (from UR scope and the existing event rules) | Maintainer |
| Whether a replayed last page repeats its text | before_prd | resolved | Yes, only for the identical retry of a revised version (approved UR scope); ordinary cards keep their behavior | Maintainer |
| How pages are closed and reopened without changing the document range | later_sd | deferred | SD defines the rendering rule; AC-002 limits it | Maintainer |
| How version numbers stay unique with damaged records | later_sd | deferred | SD defines the rule; AC-005 limits it | Maintainer |
| Which errors are refusals and which are temporary | later_sd | deferred | SD defines the split; AC-007 and AC-008 limit it | Maintainer |
| Which link form is used | later_sd | deferred | SD chooses it; AC-009 limits it | Maintainer |

## 11. Next Step

Review this PRD and approve only with:

`Approval: PRD`

The approval confirms the specified behavior, scope and criteria and permits the existing SD step.

## AGDF Approval Summary (de; source=en)

- Ziel: Wer ein bereits freigegebenes Dokument überarbeitet, soll die neue Fassung vollständig lesen können, die gültige Freigabe kennen und nicht dazu verleitet werden, an der alten Fassung weiterzuarbeiten. Dafür werden die neun Fehler aus PR #89 korrigiert.
- Umfang: Schlusstext, Seitenumbruch, Wiederholung der letzten Seite, begründete Ablehnungen, sicheres Schreiben der Präsentationsdatei, wiederholbare Freigabe, Vorschau-Link, Dateien mit Byte-Order-Mark und die Statuskarte; je Kriterium ein Regressionstest. Nicht enthalten sind andere Freigaberegeln, neue Formate oder Befehle, eine Neugestaltung der Karte, der Claude-Begleiter im Terminal, die Reparatur beschädigter Dateien sowie Version, Release, Commit und Push.
- Entscheidungen: Die Statuskarte kehrt nach der Entscheidung, einem neueren Ereignis, einem neuen Run-Stand oder erkennbarer Arbeit des Agenten zum normalen Zustand zurück. Nur die identische Wiederholung einer Neufassung zeigt die letzte Seite erneut. Seitendarstellung, eindeutige Fassungsnummern, Fehlertrennung und Linkform legt das SD fest.
- AC-001: Die letzte Seite nennt `Approval: <Gate>` für das vorgelegte Dokument als normalen Text, auf Deutsch und Englisch.
- AC-002: Jede Seite ist für sich lesbar: Codeblöcke sind geschlossen, fortgesetzte Tabellen wiederholen ihren Kopf, und Folgen und Schlusstext stehen nie in einem Codeblock. Der Dokumentinhalt bleibt unverändert.
- AC-003: Eine identische Wiederholung liefert jede Seite erneut, auch die letzte samt Freigabeaufruf. Geänderte Anfragen werden weiter abgewiesen.
- AC-004: Fehlt einer überarbeiteten SD oder TP die Zusammenfassung oder ein Feld, nennt die Ablehnung Dokument, Grund und erwartete Stelle.
- AC-005: Eine beschädigte Präsentationsdatei sperrt keine Neufassung mehr. Die Fassungsnummer bleibt eindeutig, die Datei bleibt unberührt, und ein vorübergehender Lesefehler gilt nicht als Beschädigung.
- AC-006: Bricht das Schreiben ab, gibt es entweder keine oder eine vollständige Präsentationsdatei, und der Vorgang lässt sich wiederholen.
- AC-007: Ein kurzer Dateifehler bei der Freigabe ist wiederholbar, nennt keinen lokalen Pfad als Grund, und derselbe Befehl gelingt danach.
- AC-008: Eine inhaltliche Ablehnung bleibt eine Ablehnung und nennt jetzt den nächsten Schritt.
- AC-009: Der Vorschau-Link zeigt unter Windows, macOS und Linux auf die vorhandene Datei, auch in der gewöhnlichen PRD-Karte.
- AC-010: Anträge und Berichte mit Byte-Order-Mark werden ausgewertet, das gespeicherte Dokument behält seine genauen Bytes.
- AC-011: Wartet eine Neufassung auf die Entscheidung, zeigt die Statuskarte „Du bist dran“ mit der Freigabeformel und bietet „Run fortsetzen“ nicht an.
- AC-012: Die bestehenden Prüfungen für Core, MCP-Server, Oberfläche und CLI sowie Payload-Budget und Kompatibilität bestehen.
