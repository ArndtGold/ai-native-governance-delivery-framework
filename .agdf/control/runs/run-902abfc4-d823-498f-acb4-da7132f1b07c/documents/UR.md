# UR: Stabilize the Companion run switcher wait after a background snapshot change

Status: draft
Gate: UR
Gate approval: open
Requirements clarification: complete
Preview requirement: none
Date: 2026-11-29
Owner: Arndt Gold

## 1. Problem

The CI check "CI / Cockpit UI · Linux22" failed on PR #85 at 5f82903d (run 46252594215, job 141316052645) in `packages/control-ui/test/companion-reading.test.tsx`, case "keeps the same decision and reading position through an unrelated background snapshot change". At line 333 `screen.findByRole('navigation', { name: 'Aktive Runs' })` gave up after its default 1 s. The code under test had not changed since the green head 114829d5. The case finishes a pending background capture inside one `act` and then waits for the run switcher, which the app renders only after the refreshed capture has been applied to the run detail (`detail.active_run_ids`). On #85 and #86, 08755d1f had already replaced a synchronous `getByRole` with this `findByRole`; on #84 the case still reads the switcher synchronously. The case exists only on the PR #84 stack (#84, #85, #86), not on `main`. Whether the switcher only arrives late under CI load or waits for a later timer-driven refresh is not yet known.

## 2. Goal

The case waits for the run switcher in a way that matches the measured cause, so it no longer fails by timing while it still asserts the same reader, notices, single source read and reading position, with one consistent version on #84, #85 and #86.

## Affected Users

- Maintainers and agents who rely on green CI for PR #84, #85 and #86.
- AGDF runs on the PR #84 stack whose closeout waits for green CI.

## 3. Scope

- Measure on the PR #84 stack, with temporary instrumentation that is removed again, how long the run switcher takes to appear after the background capture is finished, in repeated runs and under parallel CPU load, and whether its appearance depends on a timer-driven refresh.
- Change only this case in `packages/control-ui/test/companion-reading.test.tsx`: wait for the run switcher according to that cause (for example a bounded wait for a slow render, or awaiting the actual refresh trigger), keeping every existing assertion that follows.
- Deliver the change as a commit on `codex/agdf-companion-reader-and-continuation` (PR #84) and merge it up into PR #85 and PR #86, so that all three branches carry the same version of the case.
- Run the case repeatedly and under load locally, and the full control-ui Vitest suite once.

## 4. Non-Goals

- No change to product code under `packages/control-ui/src`.
- No change to other test cases, to global timeouts or to the Vitest configuration.
- No change on `main`; the case does not exist there.
- No merge of PR #84, #85 or #86.

## 5. Acceptance Signals

- The cause of the late run switcher is named with measured evidence (time distribution, or the timer the switcher depends on).
- The case waits according to that cause and keeps its assertions; #84, #85 and #86 carry the same version of the case.
- Repeated local runs, including runs under parallel CPU load, and the full control-ui Vitest suite pass.
- The checks "CI / Cockpit UI · Linux22", "Linux24" and "Win22" are green on the new heads of PR #84, #85 and #86.

## 6. Existing Source Of Truth

- `packages/control-ui/test/companion-reading.test.tsx` on the PR #84 stack and commit 08755d1f on #85.
- `packages/control-ui/src/App.tsx` (freshness check, `navigate` with background reload, `active_run_ids`) and `packages/control-ui/src/mcp/CompactCockpit.tsx` (condition for the "Aktive Runs" navigation), read only.
- Failing CI job 141316052645 of run 46252594215 on PR #85.

## 7. Risks And Unknowns

- A timing failure is hard to reproduce locally; local measurements under load are indirect evidence, the decisive proof is green CI.
- If the switcher depends on product behavior that looks wrong, that behavior is reported and stays out of scope.

## 8. Next Step

Review this UR and approve only with:

`Approval: UR`

## AGDF Approval Summary (de; source=en)

- Ziel: Der Testfall zur Hintergrundänderung wartet auf den Run-Wechsler so, wie es die gemessene Ursache verlangt. Damit scheitert er nicht mehr am Timing, prüft aber weiter denselben Leser, keine Hinweise, genau einen Quellabruf und dieselbe Leseposition, und zwar in derselben Fassung auf #84, #85 und #86.
- Problem: Auf #85 ist der Check Cockpit UI · Linux22 rot. Der Fall hat 1 Sekunde auf die Navigation Aktive Runs gewartet und dann aufgegeben, obwohl sich der geprüfte Code seit dem grünen Stand nicht geändert hat. Der Wechsler erscheint erst, wenn die neue Hintergrundabfrage in die Run-Details übernommen ist. Auf #84 liest der Fall den Wechsler sogar noch synchron. Ob er unter Last nur spät kommt oder auf eine spätere, zeitgesteuerte Abfrage wartet, ist offen.
- Umfang: Mit vorübergehender Messung klären, wie lange der Wechsler braucht und ob er an einem Timer hängt. Dann nur diesen Fall passend anpassen, alle Erwartungen bleiben. Lieferung als Commit auf #84 mit Nachziehen in #85 und #86, lokal wiederholt und unter Last testen, dazu die gesamte Vitest-Suite einmal.
- Nicht enthalten: kein Produktcode, keine anderen Testfälle, keine globalen Timeouts oder Vitest-Konfiguration, nichts auf main, kein Merge.
- Abnahmesignale: Ursache mit Messwerten benannt, Fall wartet passend und behält seine Erwartungen, gleiche Fassung auf allen drei Branches, lokale Läufe und die Suite grün, Cockpit-UI-Checks auf den neuen Ständen von #84 bis #86 grün.
- Risiken: Lokal lässt sich das Timing nur indirekt nachstellen. Wirkt das Verhalten der App selbst falsch, wird es nur gemeldet.
