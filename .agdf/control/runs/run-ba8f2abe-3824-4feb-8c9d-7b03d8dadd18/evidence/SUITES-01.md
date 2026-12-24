# Test round on the final state, 2026-12-22

The tested state has the digest 8a9125cd9ffba9192e1b89b6baf4c61e5d21251864f6f28002f9dc6e0954af41 (SHA-256 of `git diff HEAD` for `packages`, `plugins` and `scripts` plus the three new files). It was identical before and after the final test round and includes the uncommitted PR #96 fixes.

Windows 11, Node 22.22.3. Core and CLI files ran in up to seven processes, one process per file; the MCP server suite ran alone afterwards.

## Test routes of the TP

`test:run-command-flow`, `test:run-revision`, `test:companion-run-view`, `test:control-state`, `test:expanded-source-revision`: 49 files, 47 pass.

| Test file | Result | Seconds |
|---|---|---|
| approval-chain-defects-test.js | pass | 133 |
| approval-command-recovery-test.js | pass | 98 |
| artefact-recording-test.js | pass | 22 |
| artefact-template-resolver-test.js | pass | 1 |
| authoring-reassessment-test.js | pass | 91 |
| codex-companion-activity-test.js | pass | 2 |
| codex-continuation-admission-test.js | pass | 2 |
| companion-activity-test.js | pass | 0 |
| companion-events-test.js | pass | 9 |
| companion-host-neutral-test.js | pass | 50 |
| companion-journal-contract-test.js | pass | 8 |
| companion-run-view-test.js | pass | 118 |
| control-state-test.js | pass | 12 |
| decision-action-test.js | pass | 115 |
| decision-content-test.js | pass | 5 |
| decision-qualification-test.js | pass | 0 |
| early-prd-command-test.js | pass | 101 |
| evidence-bindings-test.js | pass | 30 |
| expanded-revision-recovery-test.js | pass | 246 |
| expanded-source-revision-test.js | pass | 421 |
| history-read-bounds-test.js | stops with EPERM, passes on Linux | 1 |
| large-run-revision-test.js | pass | 57 |
| presentation-decision-test.js | pass | 27 |
| presentation-delivery-test.js | pass | 53 |
| presentation-document-test.js | pass | 159 |
| preview-material-test.js | pass | 1 |
| preview-presentation-test.js | pass | 32 |
| preview-render-test.js | pass | 2 |
| preview-session-test.js | pass | 18 |
| project-initialization-test.js | stops with EPERM, passes on Linux | 49 |
| qa-deviation-acceptance-test.js | pass | 100 |
| quick-closeout-command-test.js | pass | 18 |
| report-decision-test.js | pass | 0 |
| review-findings-correction-test.js | pass | 149 |
| revision-candidate-test.js | pass | 260 |
| run-closeout-command-test.js | pass | 196 |
| run-closeout-slice-test.js | pass | 195 |
| run-command-contract-test.js | pass | 2 |
| run-command-revision-test.js | pass | 219 |
| run-command-service-test.js | pass | 65 |
| run-create-command-test.js | pass | 24 |
| run-flow-coherence-test.js | pass | 68 |
| run-material-test.js | pass | 46 |
| run-model-source-revision-test.js | pass | 78 |
| run-owned-output-recovery-test.js | pass | 68 |
| run-revision-test.js | pass | 18 |
| run-view-command-test.js | pass | 72 |
| status-card-golden-test.js | pass | 58 |
| verified-change-command-test.js | pass | 30 |

## Further Core and CLI files that use the changed readers

86 files, 85 pass.

| Test file | Result | Seconds |
|---|---|---|
| active-run-inventory-test.js | pass | 14 |
| artifact-language-test.js | pass | 51 |
| artifact-readiness-test.js | pass | 232 |
| claude-companion-adapter-test.js | pass | 55 |
| claude-companion-integrity-test.js | pass | 57 |
| claude-companion-observer-test.js | pass | 6 |
| claude-companion-parity-test.js | pass | 15 |
| claude-companion-test.js | pass | 1 |
| cli-gate-scenarios-test.js | pass | 112 |
| cockpit-changes-test.js | pass | 8 |
| cockpit-context-test.js | pass | 11 |
| cockpit-document-state-test.js | pass | 190 |
| cockpit-draft-check-test.js | stops with EPERM, passes on Linux | 102 |
| cockpit-inventory-presentation-test.js | pass | 7 |
| cockpit-list-test.js | pass | 0 |
| cockpit-provenance-test.js | pass | 5 |
| cockpit-publication-test.js | pass | 37 |
| cockpit-scoped-read-test.js | pass | 26 |
| cockpit-session-test.js | pass | 52 |
| cockpit-summary-test.js | pass | 3 |
| compact-continuation-test.js | pass | 1 |
| configuration-defaults-test.js | pass | 1 |
| control-cockpit-projection-test.js | pass | 64 |
| control-command-process-test.js | pass | 94 |
| control-command-test.js | pass | 52 |
| control-compatibility-test.js | pass | 12 |
| control-inspect-test.js | pass | 76 |
| control-maintenance-command-test.js | pass | 17 |
| control-read-provider-test.js | pass | 11 |
| control-read-snapshot-test.js | pass | 1 |
| control-scoped-capture-test.js | pass | 1 |
| delivery-path-search-test.js | pass | 13 |
| delivery-path-search-unit-test.js | pass | 0 |
| doctor-observation-test.js | pass | 44 |
| early-ur-revision-test.js | pass | 159 |
| gate-check-missing-control-test.js | pass | 3 |
| git-identity-test.js | pass | 0 |
| intake-continuation-test.js | pass | 50 |
| interaction-catalog-test.js | pass | 1 |
| interaction-presentation-test.js | pass | 7 |
| late-source-revision-test.js | pass | 172 |
| mcp-tool-errors-test.js | pass | 0 |
| missing-run-diagnostics-test.js | pass | 3 |
| next-action-test.js | pass | 0 |
| operational-localization-test.js | pass | 33 |
| parent-reconciliation-test.js | pass | 2 |
| planned-authoring-test.js | pass | 14 |
| planned-cli-test.js | pass | 11 |
| planned-cockpit-test.js | pass | 5 |
| planned-concurrency-test.js | pass | 2 |
| planned-control-version-test.js | pass | 10 |
| planned-entry-test.js | pass | 20 |
| planned-handoff-test.js | pass | 25 |
| planned-inventory-test.js | pass | 7 |
| planned-process-test.js | pass | 19 |
| planned-run-transaction-test.js | pass | 14 |
| prd-definition-test.js | pass | 99 |
| prd-readiness-test.js | pass | 1 |
| project-read-command-test.js | pass | 28 |
| repository-control-startup-test.js | pass | 28 |
| run-close-test.js | pass | 23 |
| run-closure-test.js | pass | 16 |
| run-inventory-test.js | pass | 3 |
| run-lifecycle-guard-test.js | pass | 9 |
| run-lock-test.js | pass | 6 |
| run-model-command-test.js | pass | 35 |
| run-model-journey-test.js | pass | 35 |
| run-model-test.js | pass | 16 |
| run-only-writer-test.js | pass | 26 |
| run-recovery-test.js | pass | 10 |
| run-source-revisions-test.js | pass | 179 |
| run-step-transaction-test.js | pass | 21 |
| run-title-test.js | pass | 1 |
| run-work-summary-test.js | pass | 72 |
| runtime-integrity-layout-test.js | pass | 57 |
| runtime-integrity-negative-test.js | pass | 315 |
| sd-definition-test.js | pass | 114 |
| sd-readiness-test.js | pass | 1 |
| skill-dispatch-test.js | pass | 1 |
| skill-names-test.js | pass | 2 |
| task-target-resolution-test.js | pass | 9 |
| tp-clarification-test.js | pass | 97 |
| tp-definition-test.js | pass | 111 |
| tp-readiness-test.js | pass | 1 |
| verified-change-test.js | pass | 32 |
| payload-budget-test.js | pass | 0 |

## Control UI

`npm --prefix packages/control-ui test`: 8 service tests and 472 tests in 36 files pass. Type check passes. The build is part of `npm run build:prepare`, which passes.

## MCP server

`npm --prefix packages/mcp-server test`, run route by route:

| Route | Exit code | Seconds |
|---|---|---|
| test:contract | 0 | 28 |
| test:protocol | 0 | 527 |
| test:run-command-flow | 0 | 987 |
| test:continuation | 0 | 70 |
| test:late-source-revision | 0 | 60 |
| test:cockpit-gating | 0 | 18 |
| test:generation | 0 | 190 |
| test:safety | 0 | 9 |
| test:provenance | 0 | 46 |
| test:performance | 0 | 75 |
| test:package | 0 | 23 |
| test:sdk-digest | 0 | 2 |

Performance: cold p95 2480.9 ms (limit 2500 ms), warm p95 751.7 ms (limit 1000 ms).

## Linux

Ubuntu in WSL 2, Node 22.23.5, Git 2.43.0, copy of the same source:

| Test file | Tests | Pass | Skipped |
|---|---|---|---|
| project-initialization-test.js | 28 | 28 | 0 |
| history-read-bounds-test.js | 1 | 1 | 0 |
| cockpit-draft-check-test.js | 5 | 5 | 0 |
| revision-candidate-test.js | 15 | 15 | 0 |
| preview-presentation-test.js | exit code 0 | | |

## Other checks

- `npm run compatibility:check`: pass after `npm run compatibility:record` (56 scenarios, 0 failed)
- `node packages/cli/scripts/payload-budget-test.js`: pass, 468 files and 5031283 bytes
- `node scripts/ci-plan-test.mjs`: 15 of 15 pass
- `npm run check:community-health`: pass
