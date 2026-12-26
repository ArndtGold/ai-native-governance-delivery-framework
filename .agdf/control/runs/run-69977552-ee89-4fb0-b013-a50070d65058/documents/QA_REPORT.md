# QA Report: MCP dependency corrections for AGDF 0.34.0 in PR #105

Status: draft
Gate: QA
Gate approval: open
Based on: TP, implementation evidence, task-plan review, clean implementation review and code review
Date: 2026-12-26
Owner: Codex

## 1. QA Decision

Decision: pass

The local change meets the technical checkpoint in [TP section 3](TP.md#independent-review-and-decision-timing). All required local checks and the separate verification were completed on the same candidate. The later remote comparison remains mandatory before assessing the PR for merge.

## 2. TP Coverage

- delivered_result: The local 0.34.0 candidate clears the four reported MCP package findings. Installation and reuse verify the complete four-package SDK. The packaged CLI and server support both existing protocols and reject damaged installations.

[TP Review](TP_REVIEW.md) substantiates T-001 through T-006 as fully done and T-007 as partially done. The local part of T-007 is complete. No task is wholly unstarted. There are no assigned priority exceptions or deferred local prerequisites.

| criterion_id | task_id | scenario_id | Observation and disposition |
|---|---|---|---|
| AC-001 | T-001 | SCN-001, SCN-002 | MCP audit counts fell from 4 to 0 in full and 2 to 0 in production. UI counts fell from 7 to 4 in full and 3 to 0 in production. The four targeted advisories cleared without suppression or a new high or critical finding. |
| AC-002 | T-003 | SCN-003, SCN-005 | Repeated generation and normal launcher installation agreed on server and Core 2.6.0, Zod 4.6.7 and API 1.9.1. The two HTML digests were reproducible. |
| AC-002 | T-004 | SCN-004 | The three release archives installed together. Importer resolution excluded the test client and cross-spawn from the production server. The managed installation refused an incompatible version. |
| AC-002 | T-005 | SCN-006 | Both browser resources contained the corrected client, Core and Zod within the existing limit. Neither rendered cross-spawn. No new exporter or transport was introduced. |
| AC-003 | T-002 | SCN-007, SCN-008 | An API-only edit changed the measured digest and prevented verified startup. Omission, mixed versions and shadow copies were rejected. Restoration, retained installations, stale qualification and override isolation behaved as intended. |
| AC-004 | T-005 | SCN-009, SCN-010 | Both protocols exposed nine tools. Local inspection agreed with the CLI. Invalid calls preserved state, subsequent valid calls worked and shutdown completed. Capability and error responses stayed distinct. |
| AC-005 | T-006 | SCN-011 | The separate verifier recorded predictions first, independently reproduced the baseline warnings and confirmed the corrections, integrity controls and protocol behavior on the fixed candidate. |
| AC-005 | T-007 | SCN-012 | The reviewed product files and archives matched after the complete suite. The PR head, description and check links remain pending until the authorized update. |

## 3. Evidence

- [Implementation and tests](CD_TESTS.md) records the package resolutions, both audit scopes, runtime refusals and archive hashes for the local changes against 3df33bebbd6192872597fda2c75ce9ddd902b4d6. The 26-file manifest a3672425cb298f3217b28b181f87b351f40d60804783722a26b86e4117ef110f still matches the independent review. This permits reuse of those results for this decision.
- All 12 MCP suite components, both CLI lifecycle suites, 473 UI tests plus 8 local service tests, runtime integrity stages and archive checks passed. The compatibility report evaluated 56 cases with no failures. The generated Copilot baseline accounts for 1,085 extra bytes across the same 469 files with no spare allowance.
- [Code Review](CODE_REVIEW.md#normalized-findings) resolves GHSA-46jr-4wx8-v453, GHSA-6prh-2h8m-c8cw, GHSA-mrhx-c7xc-m3w5 and GHSA-w3gc-668g-rf8f through CD+Tests. The [independent return](CODE_REVIEW.md#scn-011) confirms both audit scopes, the actual installed inventory, tamper rejection, recovery and protocol effects. All four original routes and resolutions stand. No open review finding or requested deviation.
- [Brownfield analysis](BROWNFIELD_ANALYSIS.md) and [implementation review](CLEAN_IMPLEMENTATION_REVIEW.md) confirm shared Core validation and existing packaging ownership. No visible workflow or approved UX criterion changed. The distribution diagram, metrics and compatibility evidence follow the corrected SDK. No change to approval authority or the CI time budget.

### Context Graph Impact

- memory_target: scope_artifact
- memory_reason: These version-specific measurements and checks document the existing runtime trust boundary.
- memory_refs: CD_TESTS.md, CODE_REVIEW.md and TP_REVIEW.md
- context_graph_impact: none
- context_graph_refs: CG-MCP-DISPATCH-ADAPTER, CG-QUALITY-CONTRACT
- context_graph_reconciliation: not_applicable
- context_graph_required_action: none
- context_graph_gate_effect: none
- context_graph_evidence: The existing Core and CLI owners retain their responsibilities. No source ownership drift was found.

## 4. Missing Evidence

- qualification_limits: Local macOS x86_64, Node 22.22.3 and npm 12.1.0 only. No pushed candidate, new GitHub CI result, Windows or Linux execution, live native host qualification or pre-tag release decision.

The offline observations cover only the instrumented sessions. The CI plan identifies required jobs but supplies no result. SCN-012 requires the maintainer to compare the actual pushed files and report check links when the PR is updated. Earlier Windows results cannot qualify this candidate.

## 5. Risks

- delivery_risks: The full UI development audit still reports one existing critical finding in Vite and three existing high findings in jsdom, parse5 and ws. They remain outside the approved MCP correction. Windows completion remains unverified.

Handle the UI development findings in a separate dependency change. Keep the existing timeout. Reassess the affected checks if any reviewed product file changes. A different future SDK inventory requires deliberate validation and regeneration.

## 6. Required Next Step

Obtain the maintainer's explicit QA decision on this local candidate before UAT.

## 7. Gate Approval

Approve this QA decision only with:

`Approval: QA`

## AGDF Approval Summary (de; source=en)

- Ziel: Die vier gemeldeten Sicherheitswarnungen in PR #105 für AGDF 0.34.0 beheben und unabhängig nachprüfen lassen.
- Ergebnis: Die technische QA ist lokal bestanden. Alle vier MCP-Befunde sind behoben. Das vollständige Server-Audit fiel von vier auf null, das Produktionsaudit von zwei auf null. Auch die produktiven UI-Abhängigkeiten sind ohne Befund. Server und Client verwenden 2.6.0, Zod 4.6.7 und cross-spawn 7.1.1.
- Nachweise: Die komplette MCP-Testsuite, 481 UI- und Diensttests, 56 Kompatibilitätsfälle und die Paketprüfungen bestanden. Ein separater Agent hat die vier Warnungen reproduziert und die Korrekturen am selben Stand bestätigt. Veränderte oder fehlende SDK-Dateien verhinderten den geprüften Start. Nach der Reparatur funktionierten beide Protokolle.
- Grenzen: Lokal auf macOS mit Node 22 geprüft. Die 26 Dateien und drei Paketarchive stimmen mit dem unabhängig geprüften Stand überein. Noch kein Commit oder Push. Der Abgleich mit PR #105 und der GitHub-CI einschließlich Windows steht aus. Keine neue Prüfung in nativen Hosts und keine Releasefreigabe.
- Risiken: Bei den UI-Entwicklungsabhängigkeiten bleiben vier bereits vorher vorhandene Warnungen. Vite ist kritisch betroffen, jsdom, parse5 und ws jeweils mit hoher Schwere. Ich empfehle eine separate Korrektur. Das Windows-Zeitlimit bleibt unverändert.
- Nächster Schritt: Die QA-Freigabe ermöglicht die fachliche Abnahme (UAT).
