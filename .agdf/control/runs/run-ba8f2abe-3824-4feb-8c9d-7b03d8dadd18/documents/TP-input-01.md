# TP: Fix review findings from PR #89 in revision presentation, approval and companion status

Status: draft
Gate: TP
Gate approval: open
Based on: SD
Date: 2026-12-22
Owner: Maintainer
Traceability contract: criteria-chain-v1
Planning Decisions contract: tp-decisions-v1

## 1. Task List

| task_id | Task | Owner | Dependencies |
|---|---|---|---|
| T-001 | Create `packages/core/lib/control-state/presentation-markdown.js` with the line scanner, page completion, closing of an open code block and the file link helper (SDD-002, SDD-007) | Claude (agent) | none |
| T-002 | Use page completion, the localized approval hint and the stored-page lookup in `presentation-delivery.js` (SDD-001, SDD-002, SDD-003) | Claude (agent) | T-001 |
| T-003 | Close open code blocks between sections, use the file link helper and return the approval summary explanation in `revision-presentation.js`; use the link helper in `run-presentation.js` (SDD-002, SDD-004, SDD-007) | Claude (agent) | T-001 |
| T-004 | Publish the presentation record by rename, skip and reserve damaged records of other presentations in `run-presentation.js`, and keep them in the archive set in `run-revision.js` (SDD-005) | Claude (agent) | T-003 |
| T-005 | Separate refusals from temporary errors in `approval-command.js` and `revision-approval.js`, add the read-error wrapper to `control-read/fs.js` and expose the cause in `run-presentation.js` (SDD-006) | Claude (agent) | T-004 |
| T-006 | Ignore the byte order mark for evaluation in `run-text.js`, `run-command-service.js`, `run-steps.js`, `run-presentation-render.js` and `control-evaluation/run-state.js` (SDD-008) | Claude (agent) | none |
| T-007 | Add the waiting state for a revised version to `packages/control-ui/src/mcp/CompanionCard.tsx` (SDD-009) | Claude (agent) | none |
| T-008 | Add the regression tests of section 2 and register the new Core test file in the npm test route and the CI duration baseline | Claude (agent) | T-002, T-003, T-004, T-005, T-006, T-007 |
| T-009 | Build, measure the Copilot payload, raise the baseline with a reason, run the affected suites and renew host compatibility evidence only if its check reports drift (SDD-010) | Claude (agent) | T-008 |

## 2. Verification Traceability

| criterion_id | design_decision_id | task_id | scenario_id | expected_result | evidence |
|---|---|---|---|---|---|
| AC-001 | SDD-001 | T-002 | SCN-001 | The last page of a revised version ends with the question and the exact approval text of its gate after the document text; earlier pages contain neither; checked for UR, PRD, SD and TP in German and English | Output of `revision-candidate-test.js` |
| AC-002 | SDD-002 | T-001 | SCN-002 | Documents with a diff block, a source code block and a table that are each longer than one page are delivered in pages without an open code block; continued code is fenced again with the same language, a continued table repeats its header, and the document parts joined by `page_start` and `page_end` equal the stored document | Output of `revision-candidate-test.js` |
| AC-002 | SDD-002 | T-001 | SCN-003 | For a fixed set and a seeded series of generated documents (lists, quotes, nested and tilde fences, unclosed fences, tables), a real Markdown parser shows the appended closing text of every page as normal text outside code, quote and list | Output of the control UI test `presentation-markdown.test.tsx` |
| AC-003 | SDD-003 | T-002 | SCN-004 | Repeating the call for the first, a middle and the last page with the same operation returns the identical page, for the last page including the approval call; changed content under the same operation is refused; an ordinary card keeps its empty historical answer | Output of `revision-candidate-test.js` and `presentation-delivery-test.js` |
| AC-004 | SDD-004 | T-003 | SCN-005 | A revised SD and a revised TP without the approval summary in the chat language, or with a missing field, are refused with `revision_candidate_not_ready` and a recovery text that names the document, the reason and the expected heading or field | Output of `revision-candidate-test.js` |
| AC-005 | SDD-005 | T-004 | SCN-006 | With an empty, a truncated and a structurally invalid record of the same and of another gate, preparation, delivery and approval of a revised SD succeed; the new version number is higher than the number shown by the damaged record; the damaged files stay byte-identical, also in the archive | Output of `revision-candidate-test.js` |
| AC-005 | SDD-005 | T-004 | SCN-007 | A read error with a system code on another record is still reported and changes nothing | Output of `revision-candidate-test.js` |
| AC-006 | SDD-005 | T-004 | SCN-008 | When the process ends while the record is written, the final `.json` is absent or complete, and the same operation succeeds afterwards | Output of `revision-candidate-test.js` |
| AC-007 | SDD-006 | T-005 | SCN-009 | A simulated `EBUSY` while the presentation record, the proposal or a bound document is read ends with `retryable_failure` and `write_not_committed` without a local path as reason, the Run is unchanged, and the identical command is accepted afterwards | Output of `revision-candidate-test.js` |
| AC-008 | SDD-006 | T-005 | SCN-010 | A wrong reply, an outdated proposal and changed material each stay `rejected` with their present reason and a recovery text that names the next step | Output of `revision-candidate-test.js` |
| AC-009 | SDD-007 | T-001 | SCN-011 | The link helper returns a target that a real Markdown parser resolves to the same path for Windows, macOS and Linux paths with spaces, dots, backslashes and ampersands; the links of the revised and the ordinary PRD resolve to the existing preview file | Output of `presentation-markdown.test.tsx` and `preview-presentation-test.js` |
| AC-010 | SDD-008 | T-006 | SCN-012 | A proposal, a report and a document with a byte order mark, transferred in one call and in parts, are evaluated; preview, decision and approval succeed, and the stored document keeps its exact bytes | Output of `revision-candidate-test.js` and `run-material-test.js` |
| AC-011 | SDD-009 | T-007 | SCN-013 | With a delivered revised version the card shows "Du bist dran", the request to read it in Chat and the approval text, without "Run fortsetzen" and without Codex as next actor; after a decision, a newer event, a newer revision or observed work the ordinary content returns | Output of `companion-reading.test.tsx` |
| AC-012 | SDD-010 | T-009 | SCN-014 | The affected Core and CLI suites, control UI tests with type check and build, the MCP server tests, payload budget and compatibility check pass after the baseline update | Recorded command output in the Run evidence |

## 3. Test Plan

Reuse: `presentation-delivery-test.js`, `preview-presentation-test.js`, `run-material-test.js` and `companion-reading.test.tsx` are extended. The only Core test of a complete revised version, `expanded-source-revision-test.js`, is excluded from CI, so the new file `revision-candidate-test.js` covers the regressions with one Run phase and the existing fixture; the excluded test is run once locally. Each new regression assertion is run once against the unchanged library to show that it fails there. Checking is sufficient when all scenarios pass locally on Windows and the tests that need symbolic links pass on Linux.

| criterion_id | scenario_id | test_route | environment | prerequisites_permissions | owner | expected_evidence | unavailable_action |
|---|---|---|---|---|---|---|---|
| AC-001 | SCN-001 | `node --test packages/core/test/revision-candidate-test.js` | Local Windows 11, Node 22 | `npm run build:prepare` | Claude (agent) | Passing test output | Record the failure in QA and fix before QA |
| AC-002 | SCN-002 | `node --test packages/core/test/revision-candidate-test.js` | Local Windows 11, Node 22 | `npm run build:prepare` | Claude (agent) | Passing test output | Record the failure in QA and fix before QA |
| AC-002 | SCN-003 | `npm --prefix packages/control-ui test` | Local Windows 11, Node 22 | Installed control UI dependencies | Claude (agent) | Passing test output | Record the failure in QA and fix before QA |
| AC-003 | SCN-004 | `node --test packages/core/test/revision-candidate-test.js`, `node --test packages/core/test/presentation-delivery-test.js` | Local Windows 11, Node 22 | `npm run build:prepare` | Claude (agent) | Passing test output | Record the failure in QA and fix before QA |
| AC-004 | SCN-005 | `node --test packages/core/test/revision-candidate-test.js` | Local Windows 11, Node 22 | `npm run build:prepare` | Claude (agent) | Passing test output | Record the failure in QA and fix before QA |
| AC-005 | SCN-006 | `node --test packages/core/test/revision-candidate-test.js` | Local Windows 11, Node 22 | `npm run build:prepare` | Claude (agent) | Passing test output | Record the failure in QA and fix before QA |
| AC-005 | SCN-007 | `node --test packages/core/test/revision-candidate-test.js` | Local Windows 11, Node 22 | `npm run build:prepare` | Claude (agent) | Passing test output | Record the failure in QA and fix before QA |
| AC-006 | SCN-008 | `node --test packages/core/test/revision-candidate-test.js` | Local Windows 11, Node 22 | Ability to start child Node processes | Claude (agent) | Passing test output | Record the failure in QA and fix before QA |
| AC-007 | SCN-009 | `node --test packages/core/test/revision-candidate-test.js` | Local Windows 11, Node 22 | `npm run build:prepare` | Claude (agent) | Passing test output | Record the failure in QA and fix before QA |
| AC-008 | SCN-010 | `node --test packages/core/test/revision-candidate-test.js` | Local Windows 11, Node 22 | `npm run build:prepare` | Claude (agent) | Passing test output | Record the failure in QA and fix before QA |
| AC-009 | SCN-011 | `npm --prefix packages/control-ui test`, `node --test packages/core/test/preview-presentation-test.js` | Local Windows 11, Node 22 | `npm run build:prepare` | Claude (agent) | Passing test output | Opening the link by hand in Codex and Claude Code is not part of this route and is reported as not verified |
| AC-010 | SCN-012 | `node --test packages/core/test/revision-candidate-test.js`, `node --test packages/core/test/run-material-test.js` | Local Windows 11, Node 22 | `npm run build:prepare` | Claude (agent) | Passing test output | Record the failure in QA and fix before QA |
| AC-011 | SCN-013 | `npm --prefix packages/control-ui test` | Local Windows 11, Node 22, jsdom | Installed control UI dependencies | Claude (agent) | Passing test output | Record the failure in QA and fix before QA |
| AC-012 | SCN-014 | `npm --prefix packages/cli run test:run-command-flow`, `test:run-revision`, `test:companion-run-view`, `test:control-state`, `test:expanded-source-revision`; `npm --prefix packages/control-ui test` with type check and build; `npm --prefix packages/mcp-server test`; `node packages/cli/scripts/payload-budget-test.js`; `npm run compatibility:check` | Local Windows 11, Node 22; symbolic link tests in WSL | `npm run build:prepare`; no parallel MCP and flow suites | Claude (agent) | All commands exit 0; known deviations of unchanged main are listed separately | Record the failing command and its output in QA; do not claim AC-012 |

## Planning Decisions

| Decision | Source | Status | Resolution | Owner |
|---|---|---|---|---|
| Placement of the tests for the new module | SD: Placement of the tests for the new module | resolved | Parser comparison in `packages/control-ui/test/presentation-markdown.test.tsx`, because the Markdown parser is a dependency there; flow tests in the new `packages/core/test/revision-candidate-test.js`, registered in `test:run-revision` | Maintainer |
| How the known limits of this machine are judged | TP | resolved | Tests that need symbolic links run in WSL; the absolute limits of `test:performance`, which fail on unchanged main on this machine, are reported and never claimed as passed | Maintainer |

## 4. Brownfield Scope

- `packages/core/lib/control-state/`: `presentation-markdown.js` (new), `presentation-delivery.js`, `revision-presentation.js`, `run-presentation.js`, `run-presentation-render.js`, `run-revision.js`, `approval-command.js`, `revision-approval.js`, `run-command-service.js`, `run-steps.js`, `run-text.js`.
- `packages/core/lib/control-read/fs.js` and `packages/core/lib/control-evaluation/run-state.js`.
- `packages/control-ui/src/mcp/CompanionCard.tsx` and its built output.
- Tests named in section 3, `packages/cli/package.json` (test route), `scripts/ci-duration-baseline.json`, `plugins/agdf/meta/copilot-payload-baseline.json`, and generated integrity or compatibility files only if their checks require it.

## 5. Out Of Scope

- New record versions, tools, commands or gates, and changes to ordinary decision cards beyond the preview link.
- The next-step line of the Claude terminal companion and the two artefact links in `run-presentation-render.js`.
- Repair or deletion of damaged files, changes to the PR #96 fixes, version, release, commit, push or pull request.

## 6. Risks And Blockers

- Block QA: any skipped record that serves as proof of an existing approval, or any document byte that changes through page completion.
- Block QA: a system error that is reported as a content refusal, or a content refusal that is reported as retryable.
- Revise: a read-error simulation that patches a shared module must be limited to one call and restored afterwards.
- Warn: the MCP server suite needs more than 30 minutes on this machine and must not run in parallel with other flow suites.

## 7. Next Step

Review this task and test plan and approve only with:

`Approval: TP`

## AGDF Approval Summary (de; source=en)

- Aufgaben: T-001 bis T-003 Seitendarstellung, Schlusshinweis, Wiederholung, Erklärung bei Ablehnung und Vorschau-Link; T-004 sicheres Schreiben und Überspringen beschädigter Präsentationsdateien; T-005 Trennung von Ablehnung und vorübergehendem Fehler; T-006 Byte-Order-Mark; T-007 Statuskarte; T-008 Tests; T-009 Build, Copilot-Budget und Prüfläufe.
- Szenarien: SCN-001 bis SCN-014 decken AC-001 bis AC-012 und SDD-001 bis SDD-010 ab. Darunter sind Gegenproben: Ein echter Dateifehler wird weiter gemeldet (SCN-007), geänderte Inhalte bei der Wiederholung werden abgelehnt (SCN-004), und fachliche Ablehnungen bleiben Ablehnungen (SCN-010).
- Testwege: Eine neue Core-Testdatei `revision-candidate-test.js` prüft den vollständigen Ablauf einer Neufassung, weil der bisherige Test dafür nicht in der CI läuft. Den Vergleich mit einem echten Markdown-Parser übernimmt ein neuer Test in der Control-UI. Jede neue Prüfung läuft einmal gegen den unveränderten Code und muss dort fehlschlagen. Ausführung lokal unter Windows 11 mit Node 22, Tests mit symbolischen Links in WSL.
- Entscheidungen: Die neue Core-Testdatei gehört zum bestehenden Prüflauf `test:run-revision`. Bekannte Grenzen dieses Rechners, etwa die festen Leistungsgrenzwerte, werden als offen berichtet und nicht als bestanden gezählt.
- Nicht enthalten: neue Dateiformate, Befehle oder Gates, die Zeile zum nächsten Schritt im Claude-Terminal, zwei weitere Dateilinks, Reparatur beschädigter Dateien, Version, Release, Commit und Push.
- Risiken: Die QA wird blockiert, wenn ein übersprungener Eintrag eine bestehende Freigabe belegt, wenn sich durch die Seitendarstellung ein Zeichen des Dokuments ändert oder wenn Dateifehler und Ablehnungen verwechselt werden. Ob Codex und Claude Code den Vorschau-Link öffnen, bleibt ungeprüft. Die MCP-Tests dauern auf diesem Rechner über 30 Minuten.
