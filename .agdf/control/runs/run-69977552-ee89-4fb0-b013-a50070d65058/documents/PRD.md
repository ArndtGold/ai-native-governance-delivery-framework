# PRD: Secure the MCP dependencies in AGDF 0.34.0

Status: draft
Gate: PRD
Gate approval: open
Based on: UR
Date: 2026-12-26
Owner: AGDF maintainers
Traceability contract: criteria-chain-v1

## 1. Product Scope

Resolve the four package warnings identified in [PR #105](https://github.com/ArndtGold/ai-native-governance-delivery-framework/pull/105) at 3df33bebbd6192872597fda2c75ce9ddd902b4d6. Deliver a working local MCP server whose verified installation accounts for all required SDK code. Keep the test client and its process launcher in development only.

The [approved UR](UR.md) sets the versions and the independent review requirement. The [Brownfield Review](BROWNFIELD_REVIEW.md) identified two compatibility concerns. Current checks require SDK 2.0.0, and the previous integrity check covers three packages. The new server also depends on @opentelemetry/api.

## 2. UX Intent And Success

- ui_ux_impact: none
- ux_intent_definition: not_applicable because the existing local connection, status, failure and retry experience must remain unchanged.
- primary_user_intent: Continue using the local AGDF tools without changing host configuration.
- success_signal: A valid installation connects and handles requests. A changed installation cannot retain verified status.
- primary_decision_or_action: Launch or reuse the local server as before.

## 3. Working Modes And Effective State

| working_mode | effective_state | visible_state_types | effective_state_authority | primary_state_presentation_owner |
|---|---|---|---|---|
| Plugin installation or reuse | Only the complete matching SDK qualifies as verified. | Verified, rejected, explicitly unverified | AGDF runtime integrity checks | Existing launcher diagnostics and CLI status |
| Packaged local use | CLI and server agree on 0.34.0 and communicate over stdio. | Connection, result or error | Local MCP server and protocol negotiation | Existing host or CLI |
| Development and CI | Test dependencies are available only in the development installation. | Installed versions, audit and test results | Resolved dependency sets and actual executions | npm and test reports |

## 4. Activation, Blockers, Recovery And Transitions

- activation_and_deactivation: Preserve existing installation, start, reuse and stop actions. Installation must not enable a remote service or new telemetry export.
- blockers_and_visible_next_actions: A missing, altered or incompatible dependency prevents verified use of that image. Existing diagnostics must identify failure without granting a new permission or claiming a successful launch.
- recovery_paths: Existing repair or reinstall followed by retry must restore normal operation with a complete matching package set. A prior installation alone is never evidence for the updated one.
- relevant_state_transitions: Fresh install to verified use, unchanged reuse, mismatch on a later launch, then recovery with the corrected files. Preserve the existing distinction between an explicit unverified override and verified operation.

## 5. Acceptance Criteria

- criterion_id: AC-001
  - observable_success: A clean MCP install resolves server and test client 2.6.0, Zod at least 4.6.6 and cross-spawn at least 7.1.1. Both audit scopes clear their original findings without suppressions or new high or critical findings.
  - required_evidence: Baseline and candidate npm audit results with and without development dependencies, including the resolved versions and dependency paths. A failed registry request cannot count as a clean audit.

- criterion_id: AC-002
  - observable_success: The actual plugin SDK contains the required server, Core, Zod and @opentelemetry/api dependencies. The development client and cross-spawn are absent. The packaged MCP installation also resolves a corrected runtime. The change adds no active telemetry export or remote transport.
  - required_evidence: Compare the built plugin and a clean package consumer against the reviewed dependency set. Report the source lock, installed packages and observed transport separately.

- criterion_id: AC-003
  - observable_success: Installation and reuse verify every required SDK package. If only @opentelemetry/api is changed or missing, the affected image cannot run as verified. A mixed old and new SDK is refused. Restoring a consistent installation permits retry. Prior qualification and explicit overrides cannot confer verified status on this candidate.
  - required_evidence: Positive and negative observations from disposable installations covering initial use, unchanged reuse, changed or absent files, version mismatch and recovery. Observe the actual admission result as well as the integrity data.

- criterion_id: AC-004
  - observable_success: The packaged 0.34.0 CLI and MCP server work over stdio with the existing 2026-07-28 and 2025-11-25 protocols. Discovery, valid calls, input rejection, error reporting and shutdown retain their established behavior.
  - required_evidence: Package consumer and MCP regression results for both protocols, including one valid and one rejected request. Identify any missing platform evidence.

- criterion_id: AC-005
  - observable_success: A separately commissioned agent checks the exact corrected candidate before the PR update. Its assessment covers the original four warnings and the runtime behavior. Any critical correction receives an independent replay. The PR identifies the verified revision and discloses remaining limitations.
  - required_evidence: The reviewer records its own predictions, candidate identity, checks, observations and limits. Match the reviewed product files to the PR and distinguish local checks from GitHub CI.

## 6. Non-Goals

No extra host support, protocol expansion, permission changes, unrelated package refresh, Windows time-budget adjustment or benchmark work. No merge, tag, publication or deployment.

## 7. Users And Roles

Users rely on local MCP continuity. Contributors use the development client. Maintainers own acceptance and release decisions. The independent reviewer supplies evidence without implementing the change or approving a gate.

## 8. Constraints

Preserve the AGDF 0.34.0 version, Node.js 22 baseline, current host support, offline behavior after preparation and the existing verification and approval boundaries. Use the existing generation and packaging processes. Do not weaken existing checks to make the new package set pass.

## 9. Evidence Requirements

Use the [baseline assessment](../../run-20f70327-f783-4c9e-bc69-2059ff18c07d/documents/CODE_REVIEW.md#risks) for comparison. Connect each result to the tested candidate and environment. A source audit cannot establish package contents. Earlier PR checks and the separate Windows timeout remain historical evidence. Report limitations if any requested verification is incomplete.

## 10. Risks And Open Questions

An SDK update may affect local integrations even when installation succeeds. Published package consumers may resolve different transitive versions than the plugin. The SDK's additional dependency must be covered by integrity verification without changing telemetry behavior. The remaining choices concern how to meet these requirements.

## Approval Decisions

| Decision | Timing | Status | Resolution | Owner |
|---|---|---|---|---|
| Remediation and acceptance scope | before_prd | resolved | The approved UR requires the four package corrections, verified local use and independent review before updating PR #105. Publication remains separate. | AGDF maintainers |
| Integrity and compatibility treatment | later_sd | deferred | Map package selection, reuse and refusal to the existing owners, including prior runtime identity and the new dependency. | Solution Design |
| Candidate verification | later_tp | deferred | Select the smallest reproducible checks and a separate review assignment that cover all five criteria. | Task Plan |

## 11. Next Step

After PRD approval, define how the existing package and runtime owners meet these criteria in Solution Design.

## AGDF Approval Summary (de; source=en)

- Ziel: Die vier Sicherheitswarnungen in PR #105 beheben und den lokalen MCP-Betrieb für AGDF 0.34.0 erhalten.
- Umfang: SDK und Abhängigkeiten aktualisieren. Die bisherige Integritätsprüfung erfasst die neue Bibliothek @opentelemetry/api noch nicht. Sie muss bei Installation und erneutem Start mitgeprüft werden.
- AC-001: Server und Testclient verwenden 2.6.0, Zod mindestens 4.6.6 und cross-spawn mindestens 7.1.1. Beide npm-Audits bestätigen die Behebung ohne neue hohe oder kritische Befunde.
- AC-002: Die Laufzeit enthält alle nötigen Bibliotheken. Testclient und cross-spawn bleiben draußen. Keine neue Telemetrieübertragung oder Netzwerkschnittstelle.
- AC-003: Geänderte, fehlende oder gemischte SDK-Dateien dürfen nicht als geprüft gelten. Nach Wiederherstellung funktioniert der erneute Start.
- AC-004: CLI und Server aus den Paketen funktionieren mit beiden bisherigen Protokollen und weisen ungültige Anfragen weiterhin zurück.
- AC-005: Ein separat beauftragter Agent prüft den korrigierten Stand unabhängig. Ergebnisse und offene Punkte werden vor der Aktualisierung von PR #105 abgeglichen.
- Entscheidungen: Die UR legt den Umfang fest. Die technische Umsetzung und die Testauswahl folgen in SD und TP. Keine Änderung des Windows-Zeitlimits, kein Merge und keine Veröffentlichung.
