# QA Report: Companion gate and refresh recovery

Status: draft
Gate: QA
Gate approval: open
Based on: TP, implementation evidence, task-plan review
Date: 2026-11-19
Owner: AGDF control UI

## 1. QA Decision

Decision: pass

## 2. TP Coverage

- delivered_result: The Codex Companion now puts the confirmed gate above the next step, keeps missing Codex activity inside Details, and provides a direct reload alongside recoverable stale feedback. The retained gate and step remain labelled until the new snapshot is available.

T-001 and T-002 are fully done in workspace source. AC-001 through AC-004 are covered by the automated rendering, recovery and scoped-read checks.

## 3. Evidence

- Control UI: 398 Vitest tests and 8 HTTP tests passed.
- Core: 9 Cockpit scoped-read tests passed.
- Typecheck, MCP UI build and git diff --check passed.
- Chromium: both built Companion scenarios passed in the synthetic SDK host, inline and panel.
- CD+Tests, Code Review, Task Plan Review and Clean Implementation Review are recorded. The changed-source test showed a failed retry retaining CD+Tests and a successful retry advancing the display to QA.

## 4. Missing Evidence

- qualification_limits: Workspace and synthetic-host qualification only. The changed build was not installed or exercised in the native Codex app.

## 5. Risks

- delivery_risks: Native host rendering and behavior remain to be verified if the build is installed. Repeated transient errors retain the last-known view and direct retry.

## 6. Required Next Step

Review this QA report and record the explicit QA decision. Then present UAT for the same Run.

## 7. Gate Approval

`Approval: QA`

## AGDF Approval Summary (de; source=en)

- Ergebnis: Gate und nächster Schritt stehen oben. Fehlende Codex-Aktivität erscheint nur in den Details. Bei einer behebbaren Aktualisierungsstörung gibt es direkt an der Meldung „Neu laden“. Bis zum erfolgreichen Laden bleiben Gate und Schritt als zuletzt bekannt gekennzeichnet.
- Grenzen: Die Änderung wurde im Workspace geprüft. Der MCP-Build und zwei Chromium-Tests im simulierten Codex-Host waren erfolgreich. Die installierte Codex-App wurde für diese Fassung nicht geprüft.
- Risiken: Die native Darstellung bleibt offen. Bei erneutem Lesefehler bleibt die Ladeaktion verfügbar. Bei abgelaufener Sitzung verweist die Ansicht auf erneutes Öffnen.
- Nachweise: 398 UI-Tests, 8 HTTP-Tests, 9 Core-Tests, Typecheck und MCP-Build bestanden.
