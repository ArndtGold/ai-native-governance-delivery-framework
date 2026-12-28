# TP Review: Companion activity structure slice

Gate: QA
Type: TP Review
Run: run-5735be5d-98f8-4b4f-a339-9c1166671c91
Approved TP: .agdf/control/runs/run-5735be5d-98f8-4b4f-a339-9c1166671c91/documents/TP.md (sha256:7f438ddad968c2592fce2db5c8e8a5c952a93535a5bf0824517bca36332e8551)
Implementation: commit f66735b5 on `agdf/shared-companion-activity`
Reviewer: Claude (agent, task-plan-review)
reviewed_at: 2026-11-17

## Task Coverage

| task_id | Planned | Delivered | Evidence |
|---|---|---|---|
| T-001 | Policy to Core, static import, projection and manifest clean-up, Copilot removal | yes | `packages/core/lib/companion/activity.js`; `codex-activity.js` imports `./activity.js`; `binding.js`, `core-projection.mjs` and the manifest entry no longer reference the template; `core-projection.mjs` removes `companion/activity.js` for Copilot |
| T-002 | Byte-identical Companion copy with test and runtime comparison | yes | `claude-companion-integrity-test.js` byte-equality assertions; `check-runtime-integrity.mjs` compares the copy with the source or runtime Core module |
| T-003 | Control UI uses the Core module | yes | `CompanionCard.tsx`, `companion-figure.d.ts`, `cockpit-ui-build.mjs` |
| T-004 | One hook profile module for build and check | yes | `plugins/agdf/scripts/codex-companion-hooks.mjs`; `sync-package-assets.js` and `check-runtime-integrity.mjs` import it; `package-contents-test.js` lists it; layout test has the deviating case |
| T-005 | Shared bounded wait helper | yes | `withOwnedFileLockWait` in `owned-file-lock.js`; used by `journal.js` and `codex-activity.js`; `run-lock-test.js` case |
| T-006 | Link-safe store reads | yes | `load()` with `hasSymlinkComponent` and descriptor identity; file-link and junction cases in `codex-companion-activity-test.js` |
| T-007 | Refresh and verify | yes | `build:prepare` passed; Copilot baseline +263 bytes with rationale; `compatibility:record` and `compatibility:check` 56/0; commit f66735b5, not pushed |

## Criterion Coverage

| criterion_id | Scenarios | Result |
|---|---|---|
| AC-001 | SCN-001, SCN-002 | covered, passing |
| AC-002 | SCN-003, SCN-004, SCN-005 | covered, passing |
| AC-003 | SCN-006, SCN-007 | covered, passing |
| AC-004 | SCN-008 | covered; junction case passing locally, file-link case skipped locally for lack of privilege, CI result outstanding as planned in the TP |
| AC-005 | SCN-009 | covered, passing apart from the four known Windows symlink-privilege Core failures in untouched files |

## UX Intent Fidelity

The approved PRD declares `ui_ux_impact: none` and contains no applicable UX criterion, so no fidelity matrix
applies to this slice.

## Normalized Findings

No applicable normalized finding was identified: every task is delivered and every criterion is mapped to executed
scenarios. The SCN-008 file-link CI result is the evidence obligation the approved TP already placed before QA; QA
consumes it from the PR CI run.

## Decision

- decision: pass

The approved TP is fulfilled for T-001 to T-007 and all five criteria.
