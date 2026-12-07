# QA Report: Gate revisions, Codex status and the Companion

Status: draft
Gate: QA
Gate approval: open
Based on: approved TP 1, Brownfield Analysis, CD+Tests, Code Review, Task Plan Review and Clean Implementation Review
Date: 2026-12-06
Owner: Codex QA reviewer

## 1. QA Decision

- decision: pass

The registered reviews and execution evidence meet the approved criteria for the local candidate based on dcdcf176 with the two recorded corrections, installed as 0.32.0+codex.local-d67ba85ee868.

## 2. TP Coverage

- delivered_result: The installed Companion distinguishes a useful chat shortcut from a redundant one, shows the current work and versioned events, and lets a reviewer read or switch drafts. Core binds a single deliberate revision approval to the displayed replacement and its downstream impact.

T-001 through T-009 are fully done. All ten PRD criteria are fulfilled in TP_REVIEW.md. The approved task table assigns no individual P0/P1 priority. The Code Review closed both implementation findings at their owners. The Clean Implementation Review verified the existing source, presentation, transaction and event ownership across SDD-001 through SDD-008. The Brownfield and Context Graph review found the existing ownership sufficient.

## 3. Evidence

- Native Codex on macOS, SD 1. At 783 pixels the original panel showed the draft, decision hint and chat shortcut. The exact SD decision then appeared in this chat. The old panel's chat binding had expired and it kept the fallback. In a fresh 784-pixel panel linked to the same chat and material, the reader and active card remained visible with the decision hint and without the shortcut. Closing the reader restored the button. Reopening the exact same SD hid it again. The test SD remained pending. The earlier real navigation click was observed separately.
- The reviewer saw the active PRD drafting heading after one UR-2 approval. The subsequent PRD-1 result matched the Companion and journal. Both installed session hooks were checked against the selected CLI and observed in a fresh session. The December 6 Task Plan Review closes all three native observations left open in the earlier implementation report.
- CD_TESTS.md records 450 UI tests, 8 HTTP tests, 31 Chromium cases, 22 gate/phase cells, six recovery checkpoints and the packaging and compatibility checks. The browser delivery matrix additionally covers different chats and changed material. The native human PRD revision test and the replay of the exact diff provide separate decision and presentation evidence.
- The two corrected sources, their regression tests and the package baseline match the recorded file hashes. Seven relevant Core files match the installed candidate byte for byte. The installed cockpit resource matches the two browser evidence reports.
- See TP_REVIEW.md, CLEAN_IMPLEMENTATION_REVIEW.md, CODE_REVIEW.md and the desktop observations in probe-results/begleiter-revision-ug3xod2q/Pruefbericht/QA-2026-12-06/Desktop-Testlauf.json.

## 4. Missing Evidence

- qualification_limits: Qualification covers the reviewed local candidate and the tested macOS Codex host. CI on the published head predates the two local corrections. The four-gate revision matrix is automated, with a separate native human decision on PRD. UAT and release remain later decisions.

All mandatory checks for the approved task scope have evidence. A native CLI capture showed whitespace differences in model-forwarded text. Exact proposed lines and source preservation were verified in the canonical presentation replay and integrated delivery tests, as recorded in the TP Review.

## 5. Risks

- delivery_risks: A long-open panel can keep the chat shortcut visible after the 30-minute panel-to-chat association expires. Opening the Companion again restores the association. The extra button navigates to the decision and leaves the gate pending.

The observed fallback follows SDD-002 and AC-003 for missing or expired correlation. No open normalized finding or deviation acceptance is needed for this technical result.

## 6. Required Next Step

Present this exact QA result to the user for a deliberate QA decision. On acceptance, continue to UAT.

## 7. Gate Approval

Approve this QA decision only with:

`Approval: QA`

## AGDF Approval Summary (de; source=en)

- Ergebnis: Die technische QA ist bestanden. Alle neun Aufgaben und zehn Abnahmekriterien sind nachgewiesen. Codeprüfung und formale Strukturprüfung sind bestanden. Im breiten Codex-Panel verschwand „Entscheidung im Chat anzeigen“ bei geöffneter SD-Fassung und bestätigter Anzeige im selben Chat. Beim Schließen des Lesers kam der Button zurück, beim Wiederöffnen verschwand er erneut. Der Freigabehinweis blieb sichtbar.
- Grenzen: Geprüft wurde der lokal installierte Stand auf diesem Mac. Die letzte CI-Prüfung auf dem veröffentlichten Branch liegt vor den beiden lokalen Korrekturen. Die SD-Fassung im Testprojekt blieb offen.
- Risiken: Die Zuordnung eines geöffneten Panels zum Chat läuft nach 30 Minuten ab. In der alten Ansicht blieb der Button deshalb sichtbar. Ein frisch geöffneter Begleiter erkannte dieselbe Fassung wieder. Der zusätzliche Button öffnet die Entscheidung im Chat.
