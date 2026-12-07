# UR: Show Codex runtime-check trust and make Companion decisions, draft updates and events easy to follow

Status: draft
Gate: UR
Gate approval: open
Requirements clarification: complete
Preview requirement: none
Date: 2026-12-01
Owner: AGDF

## 1. Problem

Codex lists both the AGDF runtime check and the Companion at session start. AGDF reports that host permission is unverified even when Codex has marked the runtime check as enabled and trusted.

When a Run awaits approval, the Companion can show “Freigabe prüfen” alongside an open draft and instructions for answering a decision already presented in chat. The label suggests that the user needs to start a check. Clicking it asks Codex to show the decision again.

In the Companion event list, long messages wrap below their timestamp. The continuation line starts at the left edge, which makes the next event harder to distinguish.

During a chat discussion, a newer draft may arrive while the user is reading an earlier one in the Companion. The current notice occupies a full row until the reader switches. A user looking at the chat may miss a brief notification and still need to find the updated draft later.

A stale activity label in the Codex chat can make a previous approval look like current work. In the Companion, entries such as “Produktanforderungen erfasst” can also leave the reviewer unable to tell whether this is the first draft or a revision, which document version changed, or whether that version still awaits approval. When revising an approved UR, the reviewer was asked to copy a technical reopening command before seeing the changed document. Reviewers need a consistent way to decide on revisions at all four document gates.

## 2. Goal

Let a person checking an installation see the host's trust and enablement status for the runtime check when the Companion is present. When a Run needs a decision, let the user see what is pending and how to respond without requesting the same decision again.

Let the reader notice a new draft and choose when to open it. Let people scan events one row at a time and read the complete text of any clipped event. Follow work in the chat using the same recorded outcomes as in the Companion, and decide on the exact revised UR, PRD, SD or TP after seeing its content and consequences.

## Affected Users

People installing AGDF or diagnosing its automatic checks in Codex, and people reviewing Run requirements or other pending decisions or reading the event list in the Codex Companion.

## 3. Scope

Correct the interpretation of Codex hook metadata used by the CLI. Cover both the current two-hook response and previously supported single-hook installations. Exercise the corrected status command against the local Codex CLI.

The Companion automatically recognizes a pending decision. When the current draft and response instructions are visible in the Companion and that decision has already been presented in chat, omit the redundant button. Where a shortcut to bring the current decision into chat is useful, label it “Entscheidung im Chat anzeigen”. The person reviewing the draft gives approval explicitly in chat.

For work in progress, the Codex chat status names the current activity. Once AGDF records its outcome, the completed status uses the localized event text for that same Run and operation. Starting the next activity updates the status. A refresh, a retry of the same operation or an event from another Run must not make an earlier approval appear to have happened again.

Make a revision visible in the Companion event history, the Companion status and the corresponding chat status for UR, PRD, SD and TP. Name the document and give the version under review a short, readable label that stays the same throughout its review. Distinguish a newly revised draft or proposed revision, a request to approve that version, and its actual approval. The history preserves the order of recorded events. The status shows the current state and advances when the next activity begins. A proposal under review can coexist with the previously approved version. Identify which is awaiting a decision and which is still approved.

When a person asks to revise an approved UR, PRD, SD or TP, show the complete proposed version in chat, highlight what changed and name the affected documents, work or reviews in this Run. Explain which approved version will be archived and which downstream items need updating or reassessment. For each gate, offer a single explicit approval naming the document under review, alongside “Weiter bearbeiten”. The user can keep editing while the previous approval remains in force. Approval applies only to the exact version shown. AGDF handles technical identifiers and digests internally, so the reviewer can complete the revision without copying a command or confirming a separate reopening step.

In the Companion’s “Ereignisse” list, put the timestamp in a fixed-width column and the message on one line beside it. When a message overflows its available width, fade its final visible characters at the right edge. Keep the timestamp and the rest of the text legible. Provide the full message on click, keyboard focus or tap.

When a newer UR, PRD or SD becomes available for the document open in the Companion, show a brief notice from the top of the panel naming the document, for example “Neue Fassung der Anforderungen verfügbar”. The notice disappears automatically after a few seconds. A compact “Neue Fassung öffnen” link beside the document title remains available for as long as the open draft is older than the current one. The reader chooses when to switch.

## 4. Non-Goals

Installation changes, changes to host permissions and session execution tracking are outside this fix.

## 5. Acceptance Signals

- With both hooks enabled and trusted, the CLI identifies the runtime check as trusted even if the Companion appears first.
- With a trusted Companion and a disabled or untrusted runtime check, the CLI shows the disabled or review-required state of the runtime check.
- A missing or ambiguous runtime check leaves permission unverified. A valid single runtime check still works.
- A trust observation alone makes no claim that the check executed during a session.
- Open the Companion for the Hook-Fix Run with the current UR already presented in chat. The reader shows the draft and the status card explains how to answer. Neither “Freigabe prüfen” nor a second chat shortcut appears in this state. Opening or refreshing the view sends no duplicate chat request.
- When the shortcut is offered, the user sees “Entscheidung im Chat anzeigen”. One click requests the current decision in chat. The Run stays pending until the person gives an explicit decision.
- At a panel width where “Freigabe angefragt für Nutzeranforderungen” overflows but “Nutzeranforderungen erfasst” fits, both entries occupy one row each, their messages start at the same horizontal position, and only the longer message fades at its right edge.
- Widening the panel until the full message fits removes the fade. Narrowing it again restores the fade on entries that overflow. A mouse click, keyboard focus and a tap each reveal the full original text of a clipped message.
- With a draft open and scrolled partway down, revise it during the chat. The notice appears once for the new version and disappears on its own. Its appearance and dismissal preserve the document text, scroll position and keyboard focus. A refresh showing the same version leaves the notice dismissed.
- Return from the chat after the notice disappears. The heading still offers “Neue Fassung öffnen”. Activating the link opens the latest version of that document for the selected Run. The link clears once that version is displayed. Apply the same behavior to UR, PRD and SD.
- After “Freigabe erfasst für Nutzeranforderungen”, starting PRD drafting shows that activity. The corresponding completed status reads “Produktanforderungen erfasst” once AGDF records the PRD. An unknown outcome is displayed as uncertain.
- For each of UR, PRD, SD and TP, record an initial draft, revise it and request approval. In the event history the user can distinguish the original entry from the revised version, even when both were recorded in the same minute. For example, the PRD history can read “Produktanforderungen überarbeitet · Fassung 2”, then “Freigabe angefragt für Produktanforderungen · Fassung 2”. The Companion and chat identify the same version as awaiting approval. Refreshing or retrying adds no duplicate event. If the person edits again, the next request identifies the new version and earlier entries keep their version labels.
- Repeat for a previously approved document. While its revision awaits a decision, the status distinguishes the proposed version from the still-approved predecessor. Only after approval of the displayed version do the event history and the current status report the recorded approval for that version. A pending, stale, rejected or uncertain operation cannot appear as a successful revision or approval.
- Request a change to an approved UR while its PRD draft is pending. The reviewer can read the entire proposed UR and its changes, sees that the previous UR will be archived and the PRD draft must be updated, and can continue editing with the current approval still in force. Approving the displayed version once records that version and routes the dependent PRD for revision. A stale response cannot approve a later edit or approve the PRD.
- Repeat this review for a revised PRD, SD and TP. For the PRD, list affected SD and TP work if present. For the SD, identify the affected TP if present. For the TP, identify affected implementation, tests or quality reviews already present in the Run. If there is no dependent work yet, say so. At each gate, continuing to edit preserves the existing approvals. A single approval archives the superseded version and approves only the displayed replacement. Earlier gates retain their approvals, and dependent items follow their own review and approval process.

## 6. Existing Source Of Truth

Codex supplies trust and enablement through its native hook list. The CLI interprets this response in `packages/cli/lib/runtime-check-consent/codex-hooks.js`. The current checks in `packages/cli/scripts/codex-hook-observation-test.js` distinguish trust from execution.

The Companion card and its action are in `packages/control-ui/src/mcp/CompanionCard.tsx` and `CompanionContinuationAction.tsx`. The chat request lives in `packages/control-ui/src/mcp/companion-continuation.ts`. The current Run and decision revision identify the draft under review.

The user’s screenshots of “Ereignisse” show the wrapping and the generic document and approval entries. `packages/core/lib/companion/events.js` currently classifies document writes and approval operations for the Companion.

“Version” here means the content of the current draft. Each Run has one working Markdown file per document type. AGDF retains the text presented for each approval and archives affected sources during formal revisions. The reader can display the previously opened text while offering the current file. This requirement concerns that switch and can use the existing storage model. The screenshot of “Neue Fassung verfügbar” identifies the persistent notice in `packages/control-ui/src/mcp/CompanionWorkspace.tsx`.

## 7. Risks And Unknowns

Hook order is incidental. Verify which host metadata reliably identifies the runtime check across supported responses before choosing a matching rule.

Verify which existing signals identify the decision shown to the user across the reader and chat, particularly after the draft is revised.

## 8. Next Step

Review the CLI status correction, Companion decisions, draft updates, event list and chat status, and the proposed revision experience for UR, PRD, SD and TP.

## AGDF Approval Summary (de; source=en)

- Ziel: Wer die AGDF-Installation in Codex prüft, sieht die tatsächliche Freigabe des automatischen Startchecks, auch wenn der Companion ebenfalls beim Sitzungsstart läuft. Wer im Begleiter einen Entwurf prüft, erkennt automatisch, welche Entscheidung ansteht.
- Bei UR, PRD, SD und TP nennen Ereignisliste, Begleiterstatus und Chatstatus das Dokument und eine lesbare Fassung. So ist zum Beispiel „Produktanforderungen überarbeitet · Fassung 2“ von „Freigabe angefragt für Produktanforderungen · Fassung 2“ zu unterscheiden. Die Ereignisliste bewahrt den Verlauf. Der Status zeigt, was gerade ansteht.
- Wird eine bereits freigegebene Fassung überarbeitet, bleibt sichtbar, welche Fassung gilt und welche auf Freigabe wartet. Erst die tatsächliche Entscheidung erscheint als erteilte Freigabe. Erneutes Bearbeiten erhält eine neue Fassungskennung. Aktualisieren und Wiederholen erzeugen keinen doppelten Eintrag.
- Trifft beim Lesen eine neue UR-, PRD- oder SD-Fassung ein, erscheint oben im Begleiter kurz ein Hinweis mit dem Dokumentnamen. Er verschwindet nach wenigen Sekunden. Die geöffnete Fassung, die Leseposition und der Tastaturfokus bleiben dabei erhalten.
- Wer den Hinweis im Chat verpasst, findet neben dem Dokumenttitel „Neue Fassung öffnen“. Der Link öffnet die aktuelle Fassung und verschwindet nach dem Wechsel. Eine Aktualisierung mit demselben Dokumentstand blendet den Hinweis kein zweites Mal ein.
- „Fassung“ bezeichnet den Dokumentstand. Der Wechsel nutzt die bestehende Speicherung mit einer Arbeitsdatei je Dokumenttyp sowie gesonderten Freigabevorlagen und Archiven für formale Revisionen.
- Der Chat nennt die laufende Tätigkeit. Bei einem erfassten Ergebnis zeigt er denselben lokalisierten Ereignistext wie der Begleiter für diesen Run und Vorgang. Ein erneuter Statusabruf meldet die Freigabe nicht ein zweites Mal.
- Für UR, PRD, SD und TP gilt derselbe Revisionsablauf. Der Chat zeigt den vollständigen geänderten Entwurf, hebt die Änderungen hervor und nennt die Folgen für diesen Run. Eine Freigabe mit dem Dokumentnamen bestätigt genau die gezeigte Fassung und archiviert den Vorgänger. „Weiter bearbeiten“ lässt die bisherige Freigabe bestehen. Eine technische Befehlszeile entfällt.
- Die Vorschau nennt konkret, was erneut geprüft werden muss. Bei einer UR können das PRD, SD und TP sein, bei einem PRD das SD und der TP, bei einem SD der TP. Bei einem TP nennt sie betroffene Umsetzung, Tests oder Qualitätsprüfungen. Gibt es noch keine Folgearbeiten, sagt die Vorschau das. Frühere Gates behalten ihre Freigabe. Jedes betroffene Folge-Gate erhält seine eigene Entscheidung.
- Heute meldet die CLI bei zwei Start-Hooks eine ungeklärte Berechtigung. Maßgeblich sind Freigabe und Aktivierung des Runtime-Checks in der nativen Hook-Liste von Codex.
- Die Prüfung deckt beide Reihenfolgen, den bisherigen Einzel-Hook und einen deaktivierten oder ungeprüften Startcheck neben einem freigegebenen Companion ab. Fehlt der Startcheck oder ist er mehrdeutig, bleibt seine Freigabe ungeklärt.
- Die lokale Codex-CLI dient als Gegenprobe. Installation, Berechtigungsänderungen und der Nachweis einer tatsächlichen Ausführung liegen außerhalb des Fixes.
- Sind der aktuelle Entwurf und der Antwort-Hinweis rechts zu sehen und liegt dieselbe Fassung bereits im Chat zur Entscheidung vor, entfällt „Freigabe prüfen“. Öffnen und Aktualisieren des Begleiters lösen keine zweite Anfrage aus.
- Wo der Aufruf im Chat gebraucht wird, heißt der Button „Entscheidung im Chat anzeigen“. Ein Klick zeigt die Entscheidung im Chat. Die Freigabe erteilt die Person ausdrücklich.
- Unter „Ereignisse“ belegt jede Meldung eine Zeile. Die Uhrzeit steht in einer festen Spalte. Nur wenn Text über den rechten Rand hinausreicht, blenden seine letzten sichtbaren Zeichen weich aus. Passt der Text nach dem Verbreitern wieder vollständig, verschwindet der Verlauf.
- Per Klick, Tastaturfokus oder Antippen lässt sich die vollständige Meldung lesen. Prüffall bei schmalem Begleiter: „Freigabe angefragt für Nutzeranforderungen“ läuft rechts aus, während „Nutzeranforderungen erfasst“ bei ausreichendem Platz vollständig lesbar bleibt.