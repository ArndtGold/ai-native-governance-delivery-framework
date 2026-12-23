# UR: Fix Windows document links in review cards and show a waiting revision in the Claude companion

Status: draft
Gate: UR
Gate approval: open
Requirements clarification: complete
Preview requirement: none
Date: 2026-12-23
Owner: Maintainer

## 1. Problem

Two display defects are left over from the PR #89 fixes in run-ba8f2abe-3824-4feb-8c9d-7b03d8dadd18. The approved Task Plan of that Run excluded both.

1. Broken document links on Windows. `packages/core/lib/control-state/run-presentation-render.js` writes the absolute path of the presented document with backslashes into a Markdown link, once in the ordinary review card and once in the notice about a missing approval summary. Markdown reads `\.` as an escaped dot, so the separator before `.agdf` disappears and the link leads to a file that does not exist. The two preview links were already corrected with `markdownFilePath`.
2. Wrong next step in the Claude companion. While a revised version of an approved UR, PRD, SD or TP waits for a decision, the Claude companion still shows the ordinary work step, for example "Up next: Implementation". The person is not told that a decision is due and may continue work on the old version, which the later approval invalidates. The Codex status card already shows this state correctly.

## 2. Goal

A person on Windows can open the presented document from the review card. A person who uses the Claude companion sees that a revised version waits for their decision and how to approve it.

## Affected Users

- People who approve a UR, PRD, SD, TP or QA report on Windows.
- Users of the Claude companion, in the desktop pane and in the terminal.

## 3. Scope

- Both document links in `run-presentation-render.js` use the existing helper `markdownFilePath`.
- Claude companion: while the newest event of a Run is the presentation of a revised version for its current revision, the companion shows that it is the person's turn, names the revised document and the exact reply `Approval: <Gate>`, and does not offer the ordinary step. Pane, terminal text and status line agree.
- Every newer event of the Run and every newer Run revision return to the ordinary state.
- Regression tests for both defects, plus the derived files that the repository requires after such a change.

## 4. Non-Goals

- No change to approval rules, approval text, events, journal format or Run records.
- No new localized text and no redesign of the companion.
- No change to the Codex status card or to other hosts.
- No change to the accepted fixes for PR #89 and PR #96 beyond shared derived files.
- No version bump, release, commit, push or pull request without a separate explicit request.

## 5. Acceptance Signals

- After Markdown parsing, both links lead to the existing document for Windows, network share, macOS and Linux paths.
- With a waiting revised version the companion shows "Your turn", the revised document and `Approval: <Gate>` in German and English, also during a running turn. The ordinary next step is not shown.
- After the approval, a refused reply, any other newer event of the Run or a newer Run revision, the companion shows the ordinary state. Events of another Run change nothing.
- Without a readable event history the companion behaves as before.
- The new tests fail on the current state and pass afterwards. The affected Core, CLI and companion suites, the payload budget and the compatibility check pass, apart from tests that this Windows account cannot run because it may not create symbolic links.

## 6. Existing Source Of Truth

- `packages/core/lib/control-state/presentation-markdown.js` for link targets.
- `packages/core/lib/control-state/run-presentation-render.js` for the review card.
- `plugins/agdf/host-templates/claude/companion/` (`run-state.mjs`, `view.mjs`, `notice.mjs`, `events.mjs`).
- `packages/control-ui/src/mcp/CompanionCard.tsx` (`revisionWaiting`) as the model for the condition.
- `packages/cli/scripts/claude-companion-test.js` and `packages/core/test/preview-presentation-test.js`.

## 7. Risks And Unknowns

- The event history of the companion is bounded. If the event has left it, the companion shows the ordinary state, as today.
- After a refused reply the revised version still waits, but the companion shows the ordinary state. This is the same rule as in the Codex status card; the refusal in Chat names the exact reply.
- How Claude Code and Codex open local link targets is not proven for every host.

## 8. Next Step

Review this UR and approve only with:

`Approval: UR`

After approval, Brownfield Review and Mode/Slice routing decide the delivery path.

## AGDF Approval Summary (de; source=en)

- Problem: Aus den Korrekturen zu PR #89 sind zwei Anzeigefehler übrig, die der damalige Task Plan ausgenommen hatte. Unter Windows führt der Dokumentlink in der Prüfkarte ins Leere, ebenso der Link im Hinweis auf eine fehlende Zusammenfassung. Der Claude-Companion nennt weiter den normalen Arbeitsschritt, obwohl eine überarbeitete Fassung auf deine Entscheidung wartet.
- Ziel: Unter Windows lässt sich das vorgelegte Dokument aus der Karte öffnen. Der Claude-Companion zeigt, dass du dran bist, und nennt die genaue Freigabeformel.
- Betroffene: Personen, die unter Windows freigeben, und Nutzer des Claude-Companions in der Desktop-App und im Terminal.
- Umfang: Beide Links nutzen den vorhandenen Helfer für Linkziele. Im Companion gilt die Anzeige für Fenster, Terminaltext und Statuszeile, solange die Vorlage der Neufassung das neueste Ereignis des Runs ist. Dazu kommen Regressionstests und die nötigen abgeleiteten Dateien.
- Nicht enthalten: Andere Freigaberegeln, neue Texte oder Datenformate, Änderungen an der Codex-Statuskarte sowie Version, Release, Commit oder Push.
- Abnahmesignale: Beide Links führen für Windows-, Netzwerk-, macOS- und Linux-Pfade zur vorhandenen Datei. Der Companion zeigt bei wartender Neufassung „Du bist dran“ mit `Approval: <Gate>` und kehrt nach Freigabe, Ablehnung oder jedem neueren Ereignis zum normalen Zustand zurück.
- Quellen: `run-presentation-render.js`, `presentation-markdown.js`, die Companion-Module unter `plugins/agdf/host-templates/claude/companion` und als Vorbild `CompanionCard.tsx`.
- Risiken: Nach einer abgelehnten Antwort zeigt der Companion wieder den normalen Schritt, obwohl die Fassung noch wartet, genau wie die Codex-Karte. Ob jedes Programm lokale Links öffnet, ist nicht belegt.
- Nächster Schritt: Freigabe mit `Approval: UR`, danach Brownfield Review und Wahl des Lieferwegs.
