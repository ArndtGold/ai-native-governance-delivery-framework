# UR: Make the control-ui browser fixtures run on Windows

Status: draft
Gate: UR
Gate approval: open
Requirements clarification: complete
Preview requirement: none
Date: 2026-11-29
Owner: Arndt Gold

## 1. Problem

The Playwright browser specs in `packages/control-ui/test/browser/` cannot run on Windows. Several specs and one fixture derive file-system paths with `new URL('./x', import.meta.url).pathname`. On Windows this yields `/C:/...`, which is not a usable file path: the Vite library build of the test host fails with `UNRESOLVED_ENTRY`, so every case of an affected spec fails before any test logic runs, and `decision-close-integration.spec.mjs` also passes such paths as runtime fixture roots. On `main` this affects `decision-card.spec.mjs`, `decision-close-integration.spec.mjs`, `mcp-errors.spec.mjs`, `preview-review.spec.mjs` and `sdk-trace.spec.mjs`; on the PR #84 stack it additionally affects `companion-continuation-fixture.mjs`. Because the CI plan (`scripts/verify-ci.mjs`, stage `ui-tests`) runs only the control-ui service tests and Vitest, not Playwright, the breakage is invisible in CI. Run run-cce016cb had to use a temporary, uncommitted correction to obtain browser evidence on Windows.

## 2. Goal

`npm --prefix packages/control-ui run test:browser` (and single specs) can build their test hosts and run on Windows, with path derivation that is correct on Windows, Linux and macOS. The owner gets a concrete recommendation on whether and how to run the browser cases in CI.

## Affected Users

- Developers and agents on Windows who verify control-ui and Companion changes in a real browser.
- Reviewers and AGDF runs that rely on browser evidence (TP scenarios that need Playwright).

## 3. Scope

- Replace every file-system use of `new URL(..., import.meta.url).pathname` in `packages/control-ui/test/browser/` with `fileURLToPath(new URL(..., import.meta.url))` from `node:url`.
- Deliver the five spec files as a pull request against `main` from branch `agdf/browser-fixture-windows-paths`.
- Deliver the `companion-continuation-fixture.mjs` correction, which exists only on the PR #84 stack, as a small commit on `codex/agdf-companion-reader-and-continuation` (PR #84) and merge it up into PR #85 and PR #86.
- Run the affected browser specs on Windows and report the result per spec, naming any remaining failure that is not caused by path derivation.
- Write a recommendation on placing the Playwright cases in CI (runtime, browser installation, operating systems, required builds) in the pull request text.

## 4. Non-Goals

- No change to test logic, assertions, cases or timeouts.
- No fix of Windows failures that are unrelated to path derivation; they are reported as follow-ups.
- No change to the CI plan; adding Playwright to CI needs a separate owner decision.
- No change to HTTP URL `.pathname` uses (request routing in specs), which are correct on every platform.
- No merge of PR #84, #85, #86 or the new pull request.

## 5. Acceptance Signals

- No file-system use of `import.meta.url).pathname` remains under `packages/control-ui/test/browser/` on `main`-based branch and on the PR #84 stack.
- The affected specs build their test hosts on Windows; per-spec pass/fail counts are reported, with any non-path failure named and explained.
- CI of the new pull request and of PR #84, #85, #86 stays green.
- The pull request text contains the CI recommendation.

## 6. Existing Source Of Truth

- `packages/control-ui/test/browser/*.spec.mjs` and `packages/control-ui/test/browser/companion-continuation-fixture.mjs` (PR #84 stack only).
- `packages/control-ui/package.json` script `test:browser` and the Playwright configuration of control-ui.
- `scripts/verify-ci.mjs` (CI plan, stage `ui-tests`).
- Run run-cce016cb TP_REVIEW.md Evidence Route Note, which documents the defect and the temporary correction.

## 7. Risks And Unknowns

- Once the hosts build, other Windows-specific failures may surface (for example missing symlink privilege, path separators in expectations, or `decision-close-integration.spec.mjs` needing built `dist/npm` packages).
- Runtime and prerequisites of the full browser suite are not yet known; they feed the CI recommendation.
- The PR #84 stack part depends on the merge order of #84, #85, #86 and the new pull request; the same three lines must not conflict when `main` later merges into the stack.

## 8. Next Step

Review this UR and approve only with:

`Approval: UR`

## AGDF Approval Summary (de; source=en)

- Ziel: Die Playwright-Browsertests in packages/control-ui laufen auch unter Windows. Pfade werden auf allen Betriebssystemen korrekt gebildet, und du bekommst eine Empfehlung, ob und wie die Browserfälle in die CI gehören.
- Problem: Mehrere Specs und eine Fixture bilden Dateipfade über die `pathname`-Eigenschaft einer Datei-URL. Unter Windows beginnt der Pfad dann mit `/C:/`, der Testhost lässt sich nicht bauen, und alle Fälle der betroffenen Specs scheitern vor der eigentlichen Testlogik. Weil die CI kein Playwright ausführt, fällt das dort nicht auf.
- Umfang: Umstellung auf `fileURLToPath` aus `node:url` in fünf Spec-Dateien als PR gegen main, dazu die Begleiter-Fixture als kleiner Commit auf #84 mit Nachziehen in #85 und #86. Anschließend die betroffenen Specs unter Windows ausführen und eine CI-Empfehlung in den PR-Text schreiben.
- Nicht enthalten: keine Änderung an Testlogik, Assertions oder Timeouts, keine Änderung an der CI, keine Korrektur anderer Windows-Fehler (die werden gemeldet), kein Merge.
- Abnahmesignale: keine `import.meta.url).pathname`-Pfadbildung mehr in test/browser, Ergebnis pro Spec unter Windows berichtet, CI der PRs bleibt grün, CI-Empfehlung liegt vor.
- Risiken: Nach dem Fix können weitere Windows-Fehler sichtbar werden, etwa Symlink-Rechte oder fehlende dist-Builds. Laufzeit und Voraussetzungen der kompletten Browser-Suite sind noch offen.
