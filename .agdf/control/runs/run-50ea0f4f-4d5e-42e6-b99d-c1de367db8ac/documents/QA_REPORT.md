# QA Report: Fix regressions from PR #96 in lock reclaim, archive recovery and Git repository detection

Status: draft
Gate: QA
Gate approval: open
Based on: TP, implementation evidence, task-plan review
Date: 2026-12-22
Owner: Claude (agent)

## 1. QA Decision

Decision: pass

All seven acceptance criteria are met by the uncommitted change on main 20e29bb4. CD+Tests, Code Review, TP Review and Clean Implementation Review are current for SD version 3 and TP version 2 and all state pass. No normalized finding is open.

## 2. TP Coverage

- delivered_result: The five regressions from PR #96 are fixed. Git repositories with reftable storage are recognized. A writer that loses the cleanup of a dead lock gets a retryable error. Leftover `.reclaim` files no longer block writing. An interrupted archive step can be rolled back at every tested point. File systems without file identities get a clear error and no leftover files.

T-001 to T-006 are fully done. SCN-001 to SCN-012 pass. There is no partially done or skipped task. UX Intent Fidelity does not apply because the PRD declares no UI or UX impact.

## 3. Evidence

The tested state is `git diff HEAD` with SHA-256 0b155e752b2e388f6f6e96e28b0b019abc977088ef46bfd62e991b84d9520594 (nine files). It was identical before and after every test block.

| criterion_id | Result | Evidence |
|---|---|---|
| AC-001 | pass | Real reftable repository and linked worktree created with Git 2.53; stub without `reftable/` stays rejected (SCN-001, SCN-002) |
| AC-002 | pass | Live contention, retirement race and dead guard of an earlier generation (SCN-003, SCN-010, SCN-011) |
| AC-003 | pass | Empty, foreign and vanishing guards; existing assertions kept (SCN-004, SCN-005) |
| AC-004 | pass | Seven interruption points rolled back and applied again (SCN-006) |
| AC-005 | pass | Five kinds of foreign content keep recovery refused and remove nothing (SCN-007) |
| AC-006 | pass | Injected inode 0 gives the named error without leftover files (SCN-008) |
| AC-007 | pass | Affected suites, complete MCP server suite, payload budget and performance comparison (SCN-009, SCN-012); 16 further CLI suites in `evidence/CLI-SUITES-02.md` |

- Regression proof: the new tests for the fixed defects fail on the base implementation and pass with the change.
- Windows: 27 of 30 suites exit 0. `test:run-command-flow`, `test:run-revision` and `test:cockpit-core` exit 1 only because four tests need symbolic links, which this account cannot create.
- Linux: these four tests pass there with the same source (`evidence/LINUX-SUITES-02.md`, `evidence/CLI-SUITES-02.md`).
- Performance: no measurable difference from unchanged main in five alternating rounds (`evidence/PERFORMANCE-COMPARISON-02.md`). TP version 2 says that the absolute limits also fail on this machine without the change. That did not hold: all eleven runs of 2026-12-22 stay inside the limits.
- Reviews: an independent reviewer (separate agent) examined the first implementation and reported one important and four smaller findings. The author fixed them and checked the fixes with new tests; the independent reviewer did not look at the fixes again. The author also did the renewed reviews of 2026-12-22.

### Documentation and Context Graph

- impact_codes: Core lock, archive recovery, repository detection
- context_graph_impact: none
- context_graph_refs: none
- context_graph_reconciliation: not_applicable
- context_graph_required_action: none
- context_graph_gate_effect: none
- context_graph_evidence: The Brownfield Review found no Context Graph node or source-of-truth entry for owned file locks, archive ownership or repository detection, and no ownership changed.
- memory_target: scope_artifact
- memory_reason: The results concern this change only.
- memory_refs: CD+Tests, reviews and evidence files of this Run

## 4. Missing Evidence

- qualification_limits: The complete `verify:ci` chain, macOS, the MCP server suite on Linux and pull-request CI were not run. Real file systems that report inode 0 and a physical power loss were not reproduced; both are only simulated.

## 5. Risks

- delivery_risks: No open defect in the approved scope. The archive rollback now removes one unrecorded file of its own operation; order, path, identity and content limit this. The cold start of the MCP server is close to its limit on this machine (highest value 2474 ms of 2500 ms), with and without the change. One existing test, `control-read-snapshot-test.js` case "deterministic mutations", fails in WSL on unchanged main as well.

## 6. Required Next Step

Present this QA result for human approval. User acceptance (UAT) follows separately. Nothing is committed or published.

## 7. Gate Approval

Approve this QA decision only with:

`Approval: QA`

## AGDF Approval Summary (de; source=en)

- Ergebnis: Alle fünf Fehler aus PR #96 sind behoben. Die QA-Entscheidung lautet „pass“, es gibt keinen offenen Befund.
- Was jetzt funktioniert: Git-Repositorys mit reftable-Speicherung werden erkannt. Wer beim gleichzeitigen Aufräumen einer verwaisten Sperre verliert, kann es einfach erneut versuchen. Liegengebliebene `.reclaim`-Dateien blockieren keine Schreibvorgänge mehr. Ein abgebrochener Archivschritt lässt sich zurückrollen. Dateisysteme ohne Dateikennung bekommen eine klare Fehlermeldung, ohne dass Reste liegen bleiben.
- Tests unter Windows: 27 von 30 Testreihen sind vollständig bestanden. In den anderen drei scheitern nur vier Tests, weil dieses Konto keine symbolischen Links anlegen darf. Diese vier bestehen unter Linux mit demselben Quellstand.
- Leistung: Kein messbarer Unterschied zum unveränderten main. Die Aussage im TP, die festen Grenzwerte würden hier auch ohne die Änderung verfehlt, hat sich nicht bestätigt.
- Reviews: Ein unabhängiger zweiter Prüfer (eigener Agent) hat die erste Fassung geprüft und fünf Punkte gemeldet. Ich habe sie behoben und mit neuen Tests belegt; diese Korrekturen selbst hat er nicht noch einmal geprüft.
- Grenzen: Nicht geprüft sind die vollständige CI-Kette, macOS und die MCP-Testreihe unter Linux. Das deckt erst die CI eines Pull Requests ab. Dateisysteme ohne Dateikennung und Stromausfälle sind nur simuliert.
- Risiken: Beim Zurückrollen wird jetzt eine noch nicht verzeichnete Datei der eigenen Operation entfernt; Reihenfolge, Pfad, Kennung und Inhalt begrenzen das. Der Kaltstart des MCP-Servers liegt hier mit und ohne Änderung nah am Grenzwert.
- Bereits vorhanden, nicht durch diese Änderung: Ein Cockpit-Test (`control-read-snapshot-test.js`) scheitert in WSL auch auf dem unveränderten main.
- Nächster Schritt: Mit deiner Freigabe ist die technische Qualität bestätigt. Danach folgt deine Abnahme (UAT). Committet ist nichts.
