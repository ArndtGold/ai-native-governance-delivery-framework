# OR: Startup reporting corrections planned for AGDF 0.34.1

Gate: OR
Type: Orchestration Report
Report mode: OR-lite
Status: done
Run: run-27d1f0d1-8f1d-465c-91d7-6d54cd90874b

## Result

Completed the two local corrections in [UR](UR.md) on branch `codex/fix-0.34.1` from the merge of PR #105. [Brownfield Review](BROWNFIELD_REVIEW.md) selected Compact Delivery. [Code Review](CODE_REVIEW.md) passed after an independent replay of three resolved findings. No additional gate decision is pending for this local scope.

Startup now distinguishes confirmed idle inventory from delivery readiness. A missing Run store retains the repair notice and reports unknown. The Codex observer supports both native digest shapes and preserves the distinction between trusted and executed. The [draft patch notes](../../../../../docs/releases/0.34.1.md) describe these boundaries. No authority, Core policy, host setting, tag, published package or installed version changed.

## Evidence

- [Inventory replay](CODE_REVIEW.md#inventory) checked empty, active, missing, restored, malformed and blocked data. The direct Doctor outcomes under both empty-inventory settings remained intact.
- [Permission replay](CODE_REVIEW.md#permission) distinguished the runtime hook from the Companion and rejected malformed and ambiguous evidence. Codex CLI 0.178.0 exposed the trusted two-part value. The candidate CLI used isolated consent. The generated hook was tested directly on both project states.
- [Local checks](CODE_REVIEW.md#local-checks) cover both regression suites, consent, package integrity, build contracts, instruction and payload limits and the 56 deterministic compatibility scenarios. No full CI or installed candidate qualification is claimed.
- Context Graph reconciliation is not_applicable. Ownership stays unchanged. Keep the observations with this Run and the regressions in the two owning suites.

## Risk

The standard version command stopped at the missing prior tag agdf-v0.34.0. All coupled versions still identify 0.34.0. No automatic VCS work or publication is authorized. A changed installation requires fresh consent verification. A check without complete evidence must not imply successful execution.

## Next Step

The maintainer must establish the actual 0.34.0 release and tag before the standard 0.34.1 version transition can proceed. Version-specific validation remains pending. The local VCS handoff is available only upon request.
