# QA Report: Fix review findings from PR #89 in revision presentation, approval and companion status

Status: draft
Gate: QA
Gate approval: open
Based on: TP, implementation evidence, task-plan review
Date: 2026-12-22
Owner: Claude (agent)

## 1. QA Decision

Decision: pass

All twelve acceptance criteria are met by the uncommitted change on main 20e29bb4. CD+Tests, Code Review, TP Review and Clean Implementation Review are current and all state pass. No normalized finding is open.

## 2. TP Coverage

- delivered_result: The nine review findings from PR #89 are fixed. The last page of a revised version names the exact approval reply and can be fetched again. Long documents stay readable on every page. A refused SD or TP names the missing section. A damaged presentation file no longer blocks revisions. A temporary file error no longer looks like a refusal. The preview link works on Windows, files with a byte order mark are understood, and the status card shows that the person has to decide.

T-001 to T-009 are fully done. SCN-001 to SCN-014 pass. There is no partially done or skipped task. The PRD states a low UI impact without separate UX criteria; the card was checked by tests and once in a real browser in light and dark mode.

## 3. Evidence

The tested state has the digest 8a9125cd9ffba9192e1b89b6baf4c61e5d21251864f6f28002f9dc6e0954af41 (SHA-256 of `git diff HEAD` for `packages`, `plugins` and `scripts` plus the three new files). It was identical before and after the final test round and includes the uncommitted PR #96 fixes.

| criterion_id | Result | Evidence |
|---|---|---|
| AC-001 | pass | Four gates in German and English (SCN-001) |
| AC-002 | pass | Pages with diff, source code and table; comparison with a real Markdown parser (SCN-002, SCN-003) |
| AC-003 | pass | First, middle and last page repeated unchanged; changed content refused (SCN-004) |
| AC-004 | pass | SD and TP with a missing section and a missing field (SCN-005) |
| AC-005 | pass | Empty, truncated and invalid records of the same and another gate; real file error still reported (SCN-006, SCN-007) |
| AC-006 | pass | Process ended at every stage of writing (SCN-008) |
| AC-007 | pass | Simulated `EBUSY` on six files and on the UR at every read until the write (SCN-009) |
| AC-008 | pass | Wrong reply, changed material, outdated version (SCN-010) |
| AC-009 | pass | Windows, network share, macOS and Linux paths; both preview links lead to the existing file (SCN-011) |
| AC-010 | pass | Report, QA report, proposal and document in one call and in parts (SCN-012) |
| AC-011 | pass | Waiting state and seven ways back (SCN-013) |
| AC-012 | pass | Affected suites, complete MCP server suite, payload budget and compatibility check (SCN-014) |

- Regression proof: every new test for a fixed defect fails on the unchanged library and passes with the change.
- Windows: 132 of 135 Core and CLI test files pass. The other three only stop because this account cannot create symbolic links. All 480 control UI tests and the complete MCP server suite pass.
- Linux: these three files pass there with the same source, as do the two central new tests (`evidence/SUITES-01.md`).
- Reviews: an independent reviewer (separate agent) examined the implementation and reported eight points. The author fixed three and checked them with tests; the independent reviewer did not look at these fixes again.

### Documentation and Context Graph

- impact_codes: Core revision presentation, approval, run material, companion card
- context_graph_impact: none
- context_graph_refs: none
- context_graph_reconciliation: not_applicable
- context_graph_required_action: none
- context_graph_gate_effect: none
- context_graph_evidence: The Brownfield Review found no Context Graph node or source-of-truth entry for presentation delivery or revised documents, and no ownership changed.
- memory_target: scope_artifact
- memory_reason: The results concern this change only.
- memory_refs: CD+Tests, reviews and evidence files of this Run

## 4. Missing Evidence

- qualification_limits: Not checked are the complete `verify:ci` chain, macOS, the MCP server suite on Linux and pull-request CI. The preview link was not opened by hand in Codex or Claude Code. File errors were simulated.

## 5. Risks

- delivery_risks: No open defect in the approved scope. A revised version that was prepared before the update and contains a preview link on Windows or an unclosed code block must be prepared again. After a refused reply the card shows the ordinary step again although the version still waits; the refusal in Chat names the exact reply. The change sits in the same working tree as the uncommitted PR #96 fixes.

## 6. Required Next Step

Present this QA result for human approval. User acceptance (UAT) follows separately. Nothing is committed or published.

## 7. Gate Approval

Approve this QA decision only with:

`Approval: QA`

## AGDF Approval Summary (de; source=en)

- Ergebnis: Alle neun Befunde aus dem Review von PR #89 sind behoben. Die QA-Entscheidung lautet „pass“, es gibt keinen offenen Befund.
- Was jetzt funktioniert: Die letzte Seite einer Neufassung nennt die genaue Freigabeformel und lässt sich erneut abrufen. Lange Dokumente bleiben auf jeder Seite lesbar. Eine abgelehnte SD oder TP nennt den fehlenden Abschnitt. Eine beschädigte Präsentationsdatei sperrt keine Neufassung mehr, und ein kurzer Dateifehler wirkt nicht mehr wie eine Ablehnung. Der Vorschau-Link stimmt unter Windows, Dateien mit Byte-Order-Mark werden verstanden, und die Statuskarte zeigt „Du bist dran“.
- Tests unter Windows: 132 von 135 Testdateien für Core und CLI bestehen, dazu alle 480 Oberflächentests und die vollständige MCP-Testreihe. Drei Dateien scheitern nur daran, dass dieses Konto keine symbolischen Links anlegen darf; sie bestehen unter Linux mit demselben Quellstand. Jeder neue Test zu einem behobenen Fehler schlägt auf dem alten Code fehl.
- Reviews: Ein unabhängiger zweiter Prüfer (eigener Agent) hat acht Punkte gemeldet. Drei habe ich behoben und mit Tests belegt; diese Korrekturen selbst hat er nicht noch einmal geprüft. Einer traf nicht zu, die übrigen sind bekannte Grenzen oder liegen außerhalb des freigegebenen Umfangs.
- Grenzen: Nicht geprüft sind die vollständige CI-Kette, macOS und die MCP-Testreihe unter Linux. Den Vorschau-Link habe ich in Codex und Claude Code nicht von Hand geöffnet. Dateifehler sind simuliert.
- Risiken: Eine vor dem Update vorbereitete Neufassung mit Vorschau-Link unter Windows oder offenem Codeblock muss neu vorbereitet werden. Nach einer abgelehnten Antwort zeigt die Karte wieder den normalen Schritt; die Ablehnung im Chat nennt aber die richtige Formel.
- Nächster Schritt: Mit deiner Freigabe ist die technische Qualität bestätigt. Danach folgt deine Abnahme (UAT). Committet ist nichts.
