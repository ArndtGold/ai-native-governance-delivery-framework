# Implementation and test evidence for the Companion and gate revisions

## Decision
- decision: pass

## Reviewed candidate

Production Run based on UR 7, PRD 2, SD 1 and TP 1. This updates the earlier CD+Tests finding after corrections in the working tree on dcdcf176f8396bf3b73baaf2100c66de8cdfaa11. The tested source files, tests and package budget were byte-compared with the isolated build. Their SHA-256 values are in probe-results/begleiter-revision-ug3xod2q/Pruefbericht/QA-2026-12-05/Gepruefte-Dateien.json. This decision records completion of implementation and test execution. Native qualification remains subject to QA.

## Corrections and regression evidence

- AC-003/008, T-007/009. The Companion now requires an available current registered decision resource before showing the approval instructions, approval shortcut and human-turn label. A regular human question without a formal approval retains its existing label. With SD missing, the App test reproduced premature approval on the original code. On the corrected build the absence message appears on the card, and availability of the matching SD on the next read restores its source button and approval instructions. Existing stale-reader and independent UAT material tests pass.
- AC-009, T-004/009. The Core revision renderer uses the same canonical text and one-based coordinates as its diff producer. Both old and new ranges show literal lines in diff fences. A prefix on every content line preserves indentation and prevents source Markdown from closing the fence. The approved candidate stays byte-exact and the presentation remains version-bound. The baseline regression returned only the proposed line ranges; the fixed four-gate integration checks received the proposed lines, including significant spaces. A second check in an isolated copy restored the original native CLI PRD 1, applied the PRD 2 proposal to the corrected Core renderer, and matched every one of the four removed/added lines exactly against the saved source diff. SD/TP impact remained present. This second check replays the captured native inputs; the original Windows/Linux CI and older desktop binaries do not verify the patch.
- T-001 to T-008 source coverage reuses established CLI, Core transaction, Codex integration, reader, journal, archive and approval owners. Updated localized labels and routing are part of the existing PR scope. The seven earlier review corrections (db1d197d), inventory/budget fixes (3cea3d6a) and successful Guardrails on dcdcf176 remain attributable to their tested commits. No global installation or production source revision was performed for these checks.

## Executed on the corrected sources

450 UI tests, 8 HTTP service tests and the UI type check passed. All 31 Chromium cases passed across two executions (23 on the first run, eight initially failed because the disposable checkout lacked Git metadata and passed on retry after restoring HEAD). Core expanded revision matrix passed for 22 gate/phase combinations, with approval after complete delivery and six interruption checkpoints. Presentation delivery, decision and revision MCP suites passed (three test files). Both MCP UI builds, runtime packaging and assembly, build contracts, 113 deterministic skill evaluations and the complete 56-scenario compatibility check passed. Host compatibility evidence was recorded for fingerprint 9fdc4ad541340d0df066bf6d6d53afa361d41c69af01e0107b8aaf77f1f45253. The exact Copilot artifact is 466 files / 4,977,747 bytes. The local verification adds 430 bytes over the prior reviewed budget. GitHub CI on dcdcf176 covers the prior published head.

## Native coverage and open obligations

In the December 2 desktop test the reviewer deliberately approved PRD 4 and archived PRD 2 in the disposable Run. The receipt and native test chat independently confirm SCN-019 for the PRD case; production PRD 2 is still effective. The separate native CLI journey with scripted replies prepared the next SD and retained an exact source archive. Its saved comparison is the independent input for the corrected literal-diff check above. The native CLI's model-forwarded response had whitespace differences from the prepared message in that journey.

A fresh read on December 5 showed both installed session hooks enabled and trusted. The candidate CLI honored the existing personal consent identity and returned renewal_required / identity_mismatch without mutation. Positive comparison using a matching installed candidate (SCN-002), actual matched vs unconfirmed shortcut presentation (SCN-005) and a complete native activity-heading/event comparison for UR approval followed by PRD drafting (SCN-013) remain open. Synthetic host checks supply regression coverage only.

## Evidence and handoff

The reproducible test locations are packages/control-ui/test/companion-reading.test.tsx and packages/core/test/expanded-source-revision-test.js. Results, corrected PRD comparison, input identities and native observations are in probe-results/begleiter-revision-ug3xod2q/Pruefbericht/QA-2026-12-05/. The original native evidence is in Testprojekt/Pruefmaterial/CLI-Testlauf-2026-12-02 and the existing desktop test chat for this Run copy. Continue to Code Review and QA with the native limitations explicitly retained.
