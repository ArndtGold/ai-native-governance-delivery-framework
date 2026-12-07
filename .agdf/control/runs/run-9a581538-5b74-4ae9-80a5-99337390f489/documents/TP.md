# TP: Companion gate and refresh recovery

Status: draft
Gate: TP
Gate approval: open
Based on: SD
Date: 2026-11-19
Owner: AGDF control UI
Traceability contract: criteria-chain-v1
Planning Decisions contract: tp-decisions-v1

## 1. Task List

| task_id | Task | Owner | Dependencies |
|---|---|---|---|
| T-001 | Update the Codex Companion card hierarchy and move missing live activity into Details. Extend existing card coverage for all gate labels. | AGDF control UI | Approved SD and implementation preparation |
| T-002 | Expose the existing reload beside recoverable stale feedback and identify retained gate and step. Exercise failed and successful reload, expiry, and revision guards. | AGDF control UI | T-001 and existing Cockpit read lifecycle |

## 2. Verification Traceability

| criterion_id | design_decision_id | task_id | scenario_id | expected_result | evidence |
|---|---|---|---|---|---|
| AC-001 | SDD-001 | T-001 | SCN-001 | Every supported gate appears above the next step with the Run still visible | Companion render scenarios in the control UI test suite |
| AC-002 | SDD-001 | T-001 | SCN-002 | Missing activity is readable from expanded Details and absent from the main status | Collapsed and expanded Companion render checks |
| AC-003 | SDD-001 | T-002 | SCN-003 | Last-known gate and step remain labelled across a failed refresh | Retained snapshot assertions in the control UI suite |
| AC-003 | SDD-002 | T-002 | SCN-004 | Visible reload can be invoked, repeated failure preserves it, and expiry gives reopening guidance | Refresh interaction and expiry assertions |
| AC-004 | SDD-002 | T-002 | SCN-005 | Successful retry displays the newly confirmed revision and clears stale feedback while stale revision-bound operations remain guarded | Changed-source integration scenario and Cockpit scoped-read regression |

## 3. Test Plan

| criterion_id | scenario_id | test_route | environment | prerequisites_permissions | owner | expected_evidence | unavailable_action |
|---|---|---|---|---|---|---|
| AC-001 | SCN-001 | npm test from packages/control-ui | Workspace Node and Vitest DOM | Installed workspace dependencies; representative fixture with every gate | AGDF control UI | Gate and step ordering and visibility assertions | Repair local prerequisites or report missing QA proof |
| AC-002 | SCN-002 | npm test from packages/control-ui | Workspace Node and Vitest DOM | Installed workspace dependencies; missing-signal fixture | AGDF control UI | Details-only assertion | Repair local prerequisites or report missing QA proof |
| AC-003 | SCN-003 | npm test from packages/control-ui | Workspace Node and Vitest DOM | Retained snapshot and failed read fixtures | AGDF control UI | Stale presentation assertions | Repair fixture or report missing QA proof |
| AC-003 | SCN-004 | npm test from packages/control-ui | Workspace Node and Vitest DOM | Mocked stale, failure and expired responses; keyboard interaction | AGDF control UI | Visible accessible retry and expiry guidance assertions | Repair fixture or report missing QA proof |
| AC-004 | SCN-005 | npm test from packages/control-ui and node --test packages/core/test/cockpit-scoped-read-test.js from repository root | Workspace Node, Vitest and Core fixtures | Installed dependencies; new snapshot and old bound request fixtures | AGDF control UI | Current snapshot replaces retained view and Core rejects mismatched selectors | Resolve regression or report missing QA proof |

Run npm run typecheck from packages/control-ui. Reuse existing browser coverage for narrow layout if Chromium is available, using npm run test:browser from packages/control-ui. If a supported Codex host can display the changed build, inspect the narrow recovery view there. Report any live host gap explicitly. Required automated failures block readiness pending diagnosis and correction.

## Planning Decisions

| Decision | Source | Status | Resolution | Owner |
|---|---|---|---|---|
| Scenario fixtures and commands | SD: Scenario fixtures and commands | resolved | Reuse companion-reading.test.tsx, refresh-control.test.tsx and scoped-reading.test.tsx patterns, with scoped Core guards in cockpit-scoped-read-test.js. Execute the Control UI suite and typecheck and use the existing browser route when available. | AGDF control UI |

## 4. Brownfield Scope

Inspect CompanionCard.tsx, CompactCockpit.tsx, feedback.tsx, RefreshControl.tsx and App.tsx reload and reducer wiring. Keep Codex Companion ownership and existing source validation.

## 5. Out Of Scope

Hook changes, Claude Code Companion, source and approval contract changes, and distribution or publication.

## 6. Risks And Blockers

A hidden or unusable recovery action, loss of last-known clarity, stale data treated as current, or weakened revision checks blocks readiness. Missing live Codex verification is reported with the observed test scope.

## 7. Next Step

Review this task and test plan and approve with `Approval: TP`.

## AGDF Approval Summary (de; source=en)

- T-001 passt die Statuskarte für alle Gates an. Gate und nächster Schritt bleiben sichtbar. Bei fehlendem Aktivitätssignal erscheint der Hinweis nur in den Details.
- T-002 bindet „Neu laden“ direkt in die Meldung ein. Geprüft werden letzter bekannter Stand, erneuter Fehler, erfolgreiche Aktualisierung, abgelaufene Sitzung und Revisionsprüfungen.
- Die Prüfung nutzt die vorhandenen Control-UI- und Core-Tests sowie den Typecheck. Die schmale Ansicht wird geprüft, wenn ein geeigneter Browser oder Codex-Host verfügbar ist.
