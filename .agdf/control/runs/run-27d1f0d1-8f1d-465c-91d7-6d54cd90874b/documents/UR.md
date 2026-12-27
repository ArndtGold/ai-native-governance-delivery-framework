# UR: Clarify idle startup checks and recognize Codex hook trust in AGDF 0.34.1

Status: draft
Gate: UR
Gate approval: open
Requirements clarification: complete
Preview requirement: none
Date: 2026-12-26
Owner: AGDF maintainers

## 1. Problem

After PR #105 closed, a fresh Codex CLI 0.178.0 session with AGDF 0.34.0 reported an automatic check of revise with zero findings. No Run was active. Codex also reported the enabled startup hook as trusted while AGDF returned host_unverified. The user had already reviewed this specific hook and the session contained its runtime facts.

## 2. Goal

Let users distinguish an idle repository from work that needs correction, and tell whether Codex recognizes their hook decision without implying that permission alone proves execution.

## Affected Users

AGDF users reading automatic startup results and Codex users checking the status of the AGDF runtime hook after installation or upgrade.

## 3. Scope

Correct the automatic startup summary for a confirmed empty active inventory. Preserve the underlying delivery-readiness assessment. Recognize the legacy and observed two-part Codex hash formats in native hook observations. Verify both fixes, document their limits and prepare the 0.34.1 patch with the existing release process as far as the preceding release permits.

## 4. Non-Goals

No changes to approval rules, Run lifecycle, doctor readiness policy, host trust settings, Companion permissions or other installation defaults. No automatic trust, tag creation, registry publication or deployment.

## 5. Acceptance Signals

1. A startup check with confirmed absence of active Runs and zero findings explains that there is no active Run. It conveys neither a repair task nor a successful delivery. Actual findings, active Runs, ambiguous data and unavailable checks retain their distinct meanings. Direct doctor and gate outcomes stay intact.
2. With the verified runtime hook and either supported hash format, AGDF reports native trust accurately. Disabled, modified, untrusted, missing, ambiguous or malformed observations cannot establish an active check. The Companion cannot substitute for the runtime hook. Trust alone never proves execution or grants an approval.
3. Reproduce the original cases, test positive and negative boundaries and compare the candidate to a fresh Codex CLI observation. Distinguish the locally tested source from the installed version and any pending release step.

## 6. Existing Source Of Truth

The startup summary comes from scripts/sync-plugin-runtime.js. Delivery readiness belongs to packages/core/lib/control-evaluation/doctor.js and its aggregation policy. The native observation and status owners are packages/cli/lib/runtime-check-consent/codex-hooks.js and packages/cli/lib/host-adapters/codex/runtime-check.js. Existing tests include repository-control-startup-test.js and codex-hook-observation-test.js under packages/cli/scripts. RELEASE.md governs version changes.

## 7. Risks And Unknowns

An indiscriminate mapping of zero findings could hide a real decision or a broken inventory. A permissive hash parser could misreport host evidence. Check consumers of shared startup data. The required agdf-v0.34.0 tag was absent locally and remotely at intake. Version advancement depends on the actual prior release.

## 8. Next Step

After UR approval, review the existing consumers and select a proportionate correction and regression test path for both cases.

## AGDF Approval Summary (de; source=en)

- Ziel: Nutzer sollen beim Start erkennen, wenn kein Lauf aktiv ist. Codex soll eine bereits erteilte Freigabe der AGDF-Startprüfung korrekt anzeigen.
- Umfang: Für 0.34.1 die Startanzeige bei nachweislich leerer Laufliste und die Erkennung der beiden Codex-Hashformate korrigieren. Die Lieferregeln und die Berechtigungen bleiben unverändert.
- Erfolg: Echte Befunde und unklare Daten bleiben sichtbar. Die Startprüfung bleibt vom Companion getrennt. Eine Freigabe belegt für sich allein keine Ausführung. Beide Fälle mit gezielten Tests und Codex CLI prüfen.
- Quellen und Risiken: Die Startanzeige und der Codex-Adapter müssen die vorhandenen Prüfergebnisse präzise wiedergeben. Für den Versionswechsel fehlt noch das Tag agdf-v0.34.0. Kein Tag und keine Veröffentlichung in diesem Auftrag.
- Nächster Schritt: Die betroffenen Stellen und Tests prüfen und den kleinsten passenden Korrekturweg wählen.
