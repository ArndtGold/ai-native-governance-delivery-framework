# QA Report: Replace the Codex continuation boot boundary with a version rule

Status: draft
Gate: QA
Gate approval: open
Based on: TP, implementation evidence, task-plan review
Date: 2026-11-29
Owner: Arndt Gold

## 1. QA Decision

Decision: `pass`

## 2. TP Coverage

- delivered_result: The boot-scoped Companion start boundary of PR #84 (dc68ef35) is replaced by a version rule in the existing handoff store `codex-continuation.js`, again the only place that decides a Companion start: every handoff record that is not schema 2, including the schema-1 records of PR #84 development builds, blocks a Companion start only until it is older than 10 minutes and is then removed on access. A retained executable claim of an older AGDF version never blocks a Companion start or an ordinary continuation. The boot id reader, the boundary module and its checkpoint, the claim fields `boot_id`/`admission_protocol` and the Companion restart and older-connection states are removed; a leftover `mcp/executable-boot-boundary.json` is still accepted and retired. The native qualification keeps its nine observations. Commit 08970e9b on #84, merged up into #85 (8a1ea8c4) and #86 (5a739793).

All eight TP tasks (T-001 to T-008) are fully done and all sixteen scenarios (SCN-V01 to SCN-V16) are fulfilled (TP_REVIEW.md). Code Review: pass, no finding. Clean Implementation Review: pass, no finding.

## 3. Evidence

- `node --test packages/core/test/codex-continuation-admission-test.js`: 8 of 8 pass, including the retained schema-1 claim test and the SCN-004 loop over young and aged schema-1 and schema-3 records (CD_TESTS.md).
- `npm --prefix packages/mcp-server run test:continuation`, `test:safety`; `npm --prefix packages/cli run test:plugin-mcp-runtime`, `test:package-contents`, `test:companion-run-view`; `node plugins/agdf/scripts/check-runtime-integrity.mjs`: exit 0 each (CD_TESTS.md).
- packages/control-ui: `npx vitest run test/companion-continuation.test.tsx` and `typecheck`: exit 0; no legacy state text remains.
- Browser cases: `npx playwright test test/browser/sdk-trace.spec.mjs --grep "SCN-0"` on Windows 11 at 08970e9b: 25 of 25 Companion continuation cases pass, including the adapted SCN-009 (young schema-1 record blocks the action, "Run fortsetzen" returns after the 10-minute clock offset). Run with a temporary, uncommitted `fileURLToPath` correction of the fixture's Vite entry path; no test logic changed and the file was reset (TP_REVIEW.md, Evidence Route Note).
- `npm run build:prepare`, `node scripts/payload-budget.js`, `npm run compatibility:record`, `npm run compatibility:check` (56 evaluated, 0 failed): exit 0 on #84 and again on each merged tree of #85 and #86.
- Repository search on all three trees: only the planned tolerance constant (`plugin-runtime.js:12`) and its test remain of the boundary symbols.
- CI on 2026-11-29: #84 at 08970e9b, #85 at 8a1ea8c4 and #86 at 5a739793 each 194 of 194 checks success, all mergeable with merge state clean.
- Reviews: TP Review pass (UX Intent Fidelity rows AC-001, AC-003 and AC-007 fulfilled with rendered evidence), Code Review pass, Clean Implementation Review pass.

## 4. Missing Evidence

- qualification_limits: The browser cases are not part of CI (`scripts/verify-ci.mjs` runs only service tests and Vitest for the control UI); they were run once locally on Windows and only with a temporary harness path correction that is not committed, so they cannot be repeated unchanged on Windows until the fixture is fixed. CD_TESTS.md states that CI provides SCN-V05; that sealed statement is wrong and is corrected by the TP Review. No live Codex app was exercised, and the native Codex continuation qualification record was not recorded again on a real Codex host (out of the TP scope).

What remains unverified: behavior on a real Codex host with a still running PR #84 development build, and a repeatable browser run on Windows or in CI.

## 5. Risks

- delivery_risks: A still running PR #84 development build with schema-1 handoff records can coexist with the new version for up to 10 minutes and block a Companion start for that time (accepted trade-off of the Brownfield Review; the Run revision check rejects a stale second write). The tolerance for `mcp/executable-boot-boundary.json` stays in `plugin-runtime.js` until no development build of #84 with that file remains. #85 and #86 are stacked on #84 and must take any further change of #84 again.

## 6. Required Next Step

Owner decision on this QA report with `Approval: QA`; then UAT and OR.

## 7. Gate Approval

Approve this QA decision only with:

`Approval: QA`

## AGDF Approval Summary (de; source=en)

- Ergebnis: Die bootgebundene Startgrenze des Begleiters aus PR #84 (dc68ef35) ist entfernt und durch eine Versionsregel im bestehenden Übergabespeicher ersetzt. Jeder Übergabedatensatz, der nicht Schema 2 hat, also auch die Schema-1-Datensätze der PR-#84-Entwicklungsstände, sperrt einen Begleiterstart nur, bis er älter als 10 Minuten ist, und wird danach beim Zugriff entfernt. Ein zurückgebliebener Claim einer älteren AGDF-Version sperrt weder Begleiterstart noch normale Fortsetzung. Boot-ID-Leser, Grenzmodul, Claim-Felder und die Begleiterzustände für Neustart und ältere Verbindung sind entfernt. Eine liegen gebliebene Grenzdatei wird weiter toleriert und aufgeräumt. Alle Tasks T-001 bis T-008 und Szenarien SCN-V01 bis SCN-V16 sind erfüllt, beide Reviews ohne Befund. Die CI ist auf #84, #85 und #86 grün (je 194 von 194).
- Grenzen: Die Browserfälle laufen nicht in der CI. Lokal liefen sie einmal unter Windows (25 von 25), aber nur mit einer vorübergehenden, nicht committeten Korrektur des Fixture-Pfads. Die Angabe in CD_TESTS.md, die CI decke sie ab, ist falsch und im TP Review korrigiert. Eine echte Codex-App wurde nicht ausgeführt, und der native Qualifizierungsnachweis ist nicht neu aufgenommen.
- Risiken: Ein noch laufender PR-#84-Entwicklungsstand kann einen Begleiterstart bis zu 10 Minuten sperren (in der Brownfield Review akzeptiert). Die Toleranz für die alte Grenzdatei bleibt, bis kein solcher Entwicklungsstand mehr existiert. #85 und #86 müssen weitere Änderungen an #84 erneut nachziehen.
