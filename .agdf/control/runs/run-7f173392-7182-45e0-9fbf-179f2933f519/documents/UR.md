# UR: Rebalance Windows revision CI without reducing test coverage

Status: draft
Gate: UR
Gate approval: open
Requirements clarification: complete
Preview requirement: none
Date: 2026-12-26
Owner: AGDF maintainers

## 1. Problem

The Windows Node 22 revision jobs on main can exhaust the shared eight-minute execution limit before they deliver a test verdict. In [run 51981787381](https://github.com/ArndtGold/ai-native-governance-delivery-framework/actions/runs/51981787381) at `a04d4a26`, [part 3](https://github.com/ArndtGold/ai-native-governance-delivery-framework/actions/runs/51981787381/job/160719833046) timed out and then passed on retry. [Part 4](https://github.com/ArndtGold/ai-native-governance-delivery-framework/actions/runs/51981787381/job/160756547118) reached the tests after two checkout failures. Four commands passed, but only about 79 seconds remained for the last command, which timed out. The first and fourth commands took 114.0 and 158.5 seconds against estimates of 19.6 and 62.5 seconds.

[PR #106, part 3](https://github.com/ArndtGold/ai-native-governance-delivery-framework/actions/runs/51989638668/job/160744790144) also timed out. The same candidate test completed in 250.9 seconds in [PR #105](https://github.com/ArndtGold/ai-native-governance-delivery-framework/actions/runs/51976062366/job/160715890502). At 50% headroom this exceeds the 360-second planning limit even on its own. The missing Windows verdict blocks release preparation. The checkout failures are a separate observation.

## 2. Goal

Give the Windows revision checks enough room to complete within existing limits by distributing the measured work over more jobs. Keep every failure visible and every required test covered.

## Affected Users

AGDF maintainers and contributors rely on Windows results to review changes and assess release readiness.

## 3. Scope

- Update Windows scheduling estimates using traceable measurements from the affected revision jobs. Distinguish completed commands from timeouts and setup time.
- Rebalance the Windows revision work, subdividing oversized tests into independently verifiable parts where needed. Keep the same assertions, coverage and local full-suite behavior.
- Add a regression check for the observed overloads and verify that the generated CI plan preserves the required inventory and its execution constraints.

## 4. Non-Goals

No changes to product behavior, approval rules, release versions, tags or publication. No global timeout increase, automatic retry, skipped tests or weaker assertions. Git checkout behavior, unrelated suites and the startup corrections in PR #106 are outside this change.

## 5. Acceptance Signals

- The Windows revision plan uses more partitions than the four previously numbered groups. Neither overloaded combination recurs. Every group fits the existing 360-second estimate including 50% headroom. The eight-minute execution limit, ten-minute job limit and separate endurance test remain intact.
- The planner tests demonstrate that all affected cases are covered exactly once per applicable configuration, with unchanged assertions, prerequisites and local invocation. Unaffected Linux and Windows coverage is preserved.
- Recorded observations identify their source jobs. Planning checks catch the original overload and pass with the revised distribution. A timeout is never counted as a successful duration or verdict.
- Report local verification separately from actual Windows CI. Confirm the affected Windows jobs on the corrected revision before claiming the issue is resolved in CI.

## 6. Existing Source Of Truth

The canonical npm scripts own the test inventory. `scripts/ci-plan.mjs`, `scripts/ci-test-domains.mjs` and `scripts/ci-duration-baseline.json` govern grouping and cost estimates. `scripts/ci-plan-test.mjs`, `.github/workflows/verify-agdf.yml` and `docs/development/verification.md` define the relevant checks and constraints. The linked GitHub Actions logs provide measured durations.

## 7. Risks And Unknowns

Runner variability and repeated fixture setup can change elapsed time. Inspect fixture dependencies before splitting, account for setup overhead and guard against missing or duplicated cases. A new partition cannot prevent a stalled checkout. Additional jobs may increase total runner use.

## 8. Next Step

Review this UR and approve only with:

`Approval: UR`

After approval, inspect the existing planner and affected tests, then follow the applicable delivery path.

## AGDF Approval Summary (de; source=en)

- Ziel: Die Windows-Prüfungen für Revisionen auf mehr Jobs verteilen, damit sie innerhalb der bisherigen Zeitgrenzen ein vollständiges Ergebnis liefern.
- Anlass: Auf main liefen die Teile 3 und 4 ins Zeitlimit. Bei PR #106 traf es erneut Teil 3. Betroffen sind Maintainer und Beitragende, die auf die Ergebnisse für Review und Release angewiesen sind.
- Umfang: Gemessene Laufzeiten für die Planung übernehmen, bei Bedarf lange Tests aufteilen und die vollständige Abdeckung mit einem Regressionstest absichern.
- Grenzen: Alle Prüffälle, Aussagen und Zeitlimits bleiben erhalten. Kein automatischer Neustart, keine Änderung am Checkout, am Produkt, an PR #106 oder an der Veröffentlichung.
- Nachweis: Jede betroffene Prüfung läuft je Konfiguration genau einmal. Die Planung hält 360 Sekunden einschließlich 50 Prozent Reserve ein. Für die Ausführung bleiben acht Minuten, für den Job zehn. Die echten Windows-Ergebnisse werden getrennt von den lokalen Tests geprüft.
- Grundlage: npm-Skripte, CI-Planer, Laufzeitdaten, Workflow und die Protokolle von main, #105 und #106. Mehr Jobs erhöhen den Aufwand für die Vorbereitung. Schwankende Laufzeiten und blockierte Checkouts bleiben mögliche Risiken.
- Nächster Schritt: Nach Freigabe die Aufteilung und gemeinsame Testdaten prüfen und die Korrektur gezielt umsetzen.
