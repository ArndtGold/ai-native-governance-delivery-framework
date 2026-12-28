# Clean Implementation Review: Companion activity structure slice

Gate: QA
Type: Clean Implementation Review
Run: run-5735be5d-98f8-4b4f-a339-9c1166671c91
Implementation: commit f66735b5 on `agdf/shared-companion-activity`
Reviewer: Claude (agent, clean-implementation-review)
reviewed_at: 2026-11-17

## Structural Assessment

| Dimension | Result | Evidence |
|---|---|---|
| Single ownership | pass | One canonical policy file in Core (`packages/core/lib/companion/activity.js`); the Companion copy is verified byte for byte in the test and the runtime check, so it is a checked projection, not a second source |
| No parallel structures | pass | The duplicated hook literals and lock loops are gone; `git grep` finds `codexCompanionHooks` only in its module, the build and the check, and `withOwnedFileLockWait` only in the lock owner and its two callers |
| Layering | pass | Core no longer depends on a host template; the Claude Companion still imports only its own modules (SDD-010); the integrity script loads its sibling module like its other helpers |
| Naming and conventions | pass | Existing comment style, error codes (`AGDF_CODEX_COMPANION_HOOKS_MISSING`) and ESM conventions followed; no new dependency |
| Dead code | pass | `companionActivityURL`, the projection copy step, the manifest dynamic-import entry and the local `withStoreLock` were removed |
| Tests | pass | New negative and boundary cases (deviating hook profile, byte drift, live lock owner, linked store) sit beside the existing suites they extend |

## Normalized Findings

No applicable normalized finding was identified, so no finding rows are recorded.

## Decision

- decision: pass

The slice leaves one owner per structure, no parallel copies and no new layering exception.
