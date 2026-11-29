# UR: Stabilize the Companion reader session notice test

Status: draft
Gate: UR
Gate approval: open
Requirements clarification: complete
Preview requirement: none
Date: 2026-11-29
Owner: Arndt Gold

## 1. Problem

The CI check "CI / Cockpit UI · Linux22" failed on PR #84 at 03a410aa in `packages/control-ui/test/companion-reading.test.tsx`, case "keeps the reading and offers chat reopening for session_invalid at 1360 px": the reader notice was `undefined` instead of "Die Sitzung ist ungültig. Öffne den Begleiter im Chat erneut.". The code under test did not change since the green head 08970e9b, and the file passes locally in 6 of 6 runs (49 of 49 each). The case fires `visibilitychange`, waits for one `act`, and then reads `.companion-reader-notice` synchronously, although the notice appears only after the rejected freshness read has been processed. Under CI load that read can come too early, so the case is timing dependent. The neighbouring case "shows a single recovery notice at the open draft and logs the operation and typed error" reads the reader notice the same way after a freshness result. Both cases came with 55ed4929 and exist only on the PR #84 stack (#84, #85, #86), not on `main`.

## 2. Goal

The two reader-notice cases wait for the notice to appear instead of reading it once, so they no longer fail by timing while still asserting the same text and the same single notice.

## Affected Users

- Maintainers and agents who rely on green CI for PR #84, #85 and #86.
- AGDF runs on the PR #84 stack whose closeout waits for green CI.

## 3. Scope

- In `packages/control-ui/test/companion-reading.test.tsx`, wait for the reader notice with `waitFor` (already imported from `@testing-library/react`) in the parametrized case "keeps the reading and offers chat reopening for $code at $size px" (three variants) and in "shows a single recovery notice at the open draft and logs the operation and typed error".
- Keep every existing assertion: the exact notice text, the absence of a button in the notice, exactly one notice, the unchanged document element and the remaining steps.
- Deliver the change as a commit on `codex/agdf-companion-reader-and-continuation` (PR #84) and merge it up into PR #85 and PR #86.
- Run the file repeatedly and under load locally, and the full control-ui Vitest suite once.

## 4. Non-Goals

- No change to product code under `packages/control-ui/src`.
- No change to other test cases, to timeouts or to the Vitest configuration.
- No change on `main`; the cases do not exist there.
- No merge of PR #84, #85 or #86.

## 5. Acceptance Signals

- The two cases use `waitFor` for the reader notice and keep their assertions.
- The file passes in repeated local runs, including runs under parallel CPU load; the full control-ui Vitest suite passes.
- The check "CI / Cockpit UI · Linux22" is green on the new heads of PR #84, #85 and #86.

## 6. Existing Source Of Truth

- `packages/control-ui/test/companion-reading.test.tsx` on the PR #84 stack (introduced by 55ed4929).
- CI plan `scripts/verify-ci.mjs`, stage `ui-tests` (`npm test` of control-ui runs Vitest).
- Failing CI job 141274723093 of run 46240060082 on PR #84.

## 7. Risks And Unknowns

- A timing failure is hard to reproduce locally; local load runs give indirect evidence only, the decisive proof is green CI.
- Other cases in the file read state synchronously after `visibilitychange` as well; they have not failed so far and stay unchanged.

## 8. Next Step

Review this UR and approve only with:

`Approval: UR`

## AGDF Approval Summary (de; source=en)

- Ziel: Die zwei Testfälle zum Hinweis im Lesebereich des Begleiters warten auf den Hinweis, statt ihn nur einmal abzufragen. Damit scheitern sie nicht mehr am Timing, prüfen aber weiter denselben Text und genau einen Hinweis.
- Problem: Auf #84 ist der Check „CI / Cockpit UI · Linux22“ rot. Der Fall zu session_invalid bei 1360 px fand den Hinweis nicht, obwohl sich der geprüfte Code seit dem grünen Stand nicht geändert hat und die Datei lokal in 6 von 6 Läufen besteht. Der Fall liest den Hinweis direkt nach einem einzigen act, bevor die abgelehnte Freshness-Abfrage sicher verarbeitet ist. Der Nachbarfall zum einzelnen Wiederherstellungshinweis liest genauso.
- Umfang: In companion-reading.test.tsx beide Fälle auf waitFor umstellen, alle Erwartungen bleiben. Lieferung als Commit auf #84 mit Nachziehen in #85 und #86. Lokal wiederholt und unter Last testen, dazu die gesamte Vitest-Suite einmal.
- Nicht enthalten: kein Produktcode, keine anderen Testfälle, keine Timeouts oder Vitest-Konfiguration, nichts auf main (dort gibt es die Fälle nicht), kein Merge.
- Abnahmesignale: beide Fälle mit waitFor und unveränderten Erwartungen; lokale Wiederholungs- und Lastläufe grün; der Check Cockpit UI ist auf den neuen Ständen von #84, #85 und #86 grün.
- Risiken: Lokal lässt sich das Timing nur indirekt nachstellen, der eigentliche Nachweis ist die grüne CI. Andere Fälle der Datei lesen ebenfalls sofort nach visibilitychange, sind aber bisher stabil und bleiben unverändert.
