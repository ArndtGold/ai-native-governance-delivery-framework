# UR: Fix the remaining control-ui browser spec failures on Windows

Status: draft
Gate: UR
Gate approval: open
Requirements clarification: complete
Preview requirement: none
Date: 2026-11-29
Owner: Arndt Gold

## 1. Problem

Run run-e5515337 (PR #87, branch `agdf/browser-fixture-windows-paths`) made the control-ui Playwright test hosts build on Windows. On Windows 11 the five affected specs `decision-card`, `decision-close-integration`, `mcp-errors`, `preview-review` and `sdk-trace` then gave 32 passed, 3 failed and 2 did not run. Three failures remain, none caused by path derivation:

1. `packages/control-ui/test/browser/decision-close-integration.spec.mjs:88` fails with `ERR_UNSUPPORTED_ESM_URL_SCHEME`. At lines 106 to 108 the case writes a generated ES module that imports the dispatcher runtime, the server entry and the cockpit resource through `JSON.stringify(join(...))`, that is as raw absolute paths. Node on Windows accepts only file URLs there.
2. `packages/control-ui/test/browser/preview-review.spec.mjs:46` (736 px) fails in `beforeAll`: it expects `fixture.f.record(true).value.outcome` to be `recorded`, but receives `accepted`. Its 360 px and 320 px cases therefore never run. The Core tests that use the same fixture sequence (`packages/core/test/preview-session-test.js` line 20, `packages/core/test/preview-presentation-test.js` line 113) expect `accepted`, so the browser expectation looks stale and does not depend on the platform.
3. `packages/control-ui/test/browser/sdk-trace.spec.mjs:945`, case "MCP negative read retains correction; blocked run remains a successful view (synthetic SDK host)", timed out after 60 s inside the combined run of the five specs, but passes alone in 8.5 s. The order-dependent cause is unknown.

The browser specs are not part of CI (`scripts/verify-ci.mjs`, stage `ui-tests`), so these failures stay unnoticed. They also block the Linux `ui-browser` CI stage that PR #87 recommends, because such a stage would start red.

## 2. Goal

The five specs pass together on Windows with the existing Playwright configuration (one worker, 60 s default timeout), without weakening any assertion, so that a browser CI stage can start green.

## Affected Users

- Developers and agents on Windows who verify control-ui and Companion changes in a real browser.
- The owner, who decides on the recommended browser CI stage.

## 3. Scope

- `decision-close-integration.spec.mjs`: generate the three imports from `pathToFileURL(...).href` (from `node:url`) instead of raw paths.
- `preview-review.spec.mjs`: confirm against the current Core recording contract that `accepted` is the outcome of this recording, and align the setup expectation. If the now running 736, 360 and 320 px cases show further stale expectations, correct them only where Core tests or the contract confirm the current behavior; otherwise report them.
- `sdk-trace.spec.mjs:945`: reproduce the timeout in a combined run, find the order-dependent cause and fix it in the test harness. Raising the case timeout counts as a fix only if the case is shown to be slow rather than blocked.
- Deliver the change on a new branch `agdf/browser-spec-remaining-failures` from `agdf/browser-fixture-windows-paths` as a pull request against that branch (stacked on PR #87).
- Run the five specs together on Windows before and after the change and report the result per spec.

## 4. Non-Goals

- No change to product code outside test files. If a failure is caused by product code, it is reported and stays out of scope.
- No change to the CI plan; the browser CI stage stays a separate owner decision.
- No change to other specs, and no weakening, removal or skipping of assertions or cases.
- No change on the PR #84 stack, whose `sdk-trace.spec.mjs` has additional Companion cases.
- No merge of PR #87 or the new pull request.

## 5. Acceptance Signals

- The five specs pass together on Windows 11; before and after counts are reported per spec.
- The diff touches only test files under `packages/control-ui/test/browser/`, and every changed expectation names the Core test or contract that confirms it.
- The cause of the `sdk-trace.spec.mjs:945` timeout is named with evidence.
- CI of the new pull request stays green.

## 6. Existing Source Of Truth

- `packages/control-ui/test/browser/{decision-close-integration,preview-review,sdk-trace}.spec.mjs` on `agdf/browser-fixture-windows-paths`.
- `packages/core/test/preview-session-test.js` and `packages/core/test/preview-presentation-test.js` for the recording outcome of the preview fixture.
- `packages/control-ui/playwright.config.mjs` (one worker, 60 s timeout).
- PR #87 text and run run-e5515337 Code Review, which list the three failures.

## 7. Risks And Unknowns

- Once the preview-review cases run, further failures may surface that are unrelated to the stale expectation.
- The `sdk-trace` timeout may come from shared state between cases or from product code; the second case is out of scope and would only be reported.
- The PR #84 stack has its own copy of `sdk-trace.spec.mjs`; a harness fix may later need to be carried there when `main` merges into the stack.

## 8. Next Step

Review this UR and approve only with:

`Approval: UR`

## AGDF Approval Summary (de; source=en)

- Ziel: Die fünf Browser-Specs von control-ui laufen unter Windows gemeinsam grün, mit der bestehenden Playwright-Konfiguration und ohne abgeschwächte Prüfungen. Damit könnte eine Browser-Stufe in der CI grün starten.
- Problem: Nach PR #87 bleiben drei Fehler. decision-close-integration importiert in einem erzeugten Modul rohe absolute Pfade, die Node unter Windows ablehnt. preview-review erwartet beim Aufzeichnen das Ergebnis recorded, bekommt aber accepted, wie es auch die Core-Tests erwarten; deshalb laufen die Fälle für 360 und 320 px gar nicht. Der sdk-trace-Fall in Zeile 945 läuft allein in 8,5 Sekunden, im gemeinsamen Lauf aber nach 60 Sekunden in den Timeout.
- Umfang: Importe über pathToFileURL bilden, die veraltete Erwartung gegen den Core-Vertrag prüfen und angleichen, die Ursache des Timeouts finden und im Testgerüst beheben. Lieferung auf einem neuen Branch über #87 als eigener PR, mit Vorher-Nachher-Ergebnis pro Spec unter Windows.
- Nicht enthalten: kein Produktcode, keine CI-Änderung, keine anderen Specs, keine abgeschwächten oder übersprungenen Prüfungen, nichts auf dem #84-Stapel, kein Merge.
- Abnahmesignale: fünf Specs gemeinsam grün unter Windows, Diff nur in Testdateien, jede geänderte Erwartung mit Beleg aus Core-Test oder Vertrag, Ursache des Timeouts benannt, CI des neuen PR grün.
- Risiken: Sobald die preview-review-Fälle laufen, können weitere Fehler sichtbar werden. Der Timeout kann aus geteiltem Zustand oder aus Produktcode kommen; Produktcode würde nur gemeldet. Der #84-Stapel hat eine eigene Kopie von sdk-trace, dort kann der Fix später nötig werden.
