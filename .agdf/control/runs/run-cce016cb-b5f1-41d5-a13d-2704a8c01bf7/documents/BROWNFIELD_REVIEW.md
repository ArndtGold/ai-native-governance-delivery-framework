# Brownfield Review: Replace the Codex continuation boot boundary with a version rule

Gate: Brownfield Review
Type: Brownfield Review
Mode: `post_ur_review`
Status: `done`

## Run

- run_id: run-cce016cb-b5f1-41d5-a13d-2704a8c01bf7
- related_ur: .agdf/control/runs/run-cce016cb-b5f1-41d5-a13d-2704a8c01bf7/documents/UR.md
- current_gate: Brownfield Review
- reviewer: Claude (agent), on behalf of Arndt Gold
- reviewed_at: 2026-11-28

## Objective

Size and route the approved UR: replace the executable boot boundary in front of Companion continuation starts with the existing record format version of the handoff store, remove everything that only serves the boundary, keep the data root tolerance for its checkpoint file, fix the native probe signature, and merge the result up from PR #84 into #85 and #86. Revised after source revision aa3e1318: the native qualification observation `predecessor_excluded` stays, because it predates the boundary (55ed4929) and proves the cross-generation handoff rule that this Run keeps.

## UI / UX Impact Routing

- delivery_context: `brownfield`
- ui_ux_impact: `low`
- ui_ux_impact_reason: Two Companion status texts (`legacy`: older connection not confirmed; `legacy_restart`: full computer restart required) disappear because their states can no longer occur. No new screen, control, wording or interaction is added; the remaining continuation states (`ready`, `pending`, `running`, `stale`, `unavailable`) and their texts in `CompanionContinuationAction.tsx` are unchanged.
- ux_intent_definition_required: `no`
- ux_intent_definition_result: `not_applicable`

## Existing-System View

| Area | Existing owner or artefact | Evidence | Impact |
|---|---|---|---|
| Product semantics | Companion "Fortsetzen" handoff (SD of run-fc64e714): a Companion start is allowed when no live handoff exists; ordinary `continue_delivery` is never gated | `packages/core/lib/companion/codex-continuation.js` (`inspect`, `reserve`, `publish` call `startBoundary`) | `low` |
| Source of truth | Handoff store `codex-continuation.js`, record `schema_version: 2`; `readRecord` returns `legacy` for schema 1 (removed at once) and `foreign` for unknown content (blocks until mtime is 10 minutes old) | `codex-continuation.js:104-128`, `current()` at 159-164 | `low` |
| Runtime path | Boot boundary: `executable-boot-boundary.js` (195 lines), `predecessorsClear` (codex-continuation.js:29-72), `system-boot.js`; boot id pass-through in `mcp-dispatch-runtime.js:57-58,145`, `cockpit-session.js:19-23`; checkpoint calls in `plugin-runtime.js:283-286` and `install-local-plugin.js:121-128`; claim body fields in `package.js:80-88`; runtime inventory entry `SYSTEM_BOOT_ENTRY` and the conditional `dispatcherEntries` branch in `plugin-provenance.js:219-255`, `sync-plugin-runtime.js:147`, `compile-mcp-worker-runtime.mjs:63-68` | `git diff 6e166cab..HEAD`; all introduced by dc68ef35 | `medium` |
| UI / UX | `companion-continuation.ts` maps `legacy_runtime`/`boot_restart_required` to `legacy`/`legacy_restart`; `CompanionContinuationAction.tsx:43,83-84` renders them | grep `legacy_restart` | `low` |
| Persistence / data | Executable claims under `.agdf-executable-claims/` (schema 2 with `boot_id`, `admission_protocol` since dc68ef35; schema 1 on main); checkpoint `mcp/executable-boot-boundary.json`; handoff records under `codex-continuation/` | `package.js:86-88`; retention reads only claim presence (`mcpRuntimeRetirementState`, `package.js:37-49`), never claim content | `low` |
| Tests / QA | `executable-boot-boundary-test.js`; `codex-continuation-admission-test.js` (legacy record and `legacy_runtime` cases, lines 160-163, 238-276); `plugin-mcp-runtime-test.js`, `mcp-runtime-retention-test.js`, `package-contents-test.js`; `mcp-server/test/companion-continuation.test.js`, `safety.test.js`; `control-ui/test/companion-continuation.test.tsx`, browser `companion-continuation-cases.mjs`/`-fixture.mjs` (fixture passes `continuationBootId`); `packages/cli/package.json` test list | `git grep` of boundary symbols | `medium` |
| Release / operations | Copilot payload baseline, eval fingerprints and compatibility record follow the contract text change chain; native Codex continuation qualification becomes stale through the changed runtime digest; `CODEX_CONTINUATION_OBSERVATIONS` itself stays unchanged, including `predecessor_excluded` | `plugin-provenance.js:19-20`; memory of the contract change chain | `low` |

Release evidence: `system-boot.js` was introduced by dc68ef35 and `codex-continuation.js` by 55ed4929. Neither commit is contained in any tag (latest `agdf-v0.32.0`) or in `origin/main`; both exist only on the branches of #84, #85 and #86. No released image declares `system-boot.js` or writes handoff records.

## Architecture Impact

- architecture_relevance: `relevant`
- architecture_impact: `low`
- architecture_reason: The change touches the runtime/host boundary (dispatcher runtime inventory, executable claim body, launcher and installer start path) and a compatibility rule (coexistence of handoff rules across generations). It removes a mechanism instead of adding one, and every affected element is unreleased.
- architecture_evidence: runtime inventory `plugin-provenance.js:219-255` (the conditional `system-boot.js` branch exists only to keep older images verifiable, and no older image contains the file); claim writer `package.js:80-88` returns to the schema-1 body of main, which retention already accepts because it never reads claim content; handoff store `codex-continuation.js` keeps schema 2 and its 10-minute bound for unknown content; data root inspection and retirement in `plugin-runtime.js:413-466` keep accepting and removing `mcp/executable-boot-boundary.json`; tags and main checked as above.
- architecture_missing_evidence: `none`
- architecture_next_owner_and_action: SD (sd-definition) fixes the exact version rule in `readRecord`/`current`, the reduced admission signature, and the inventory removal including a local `EXECUTABLE_BOOT_BOUNDARY_NAME` constant in `plugin-runtime.js`, keeping the qualification observation list unchanged; TP fixes tests and the compatibility chain.

## Reuse And Parallel-Structure Risk

| Finding | Evidence | Risk | Required action |
|---|---|---|---|
| problem: two walks over `mcp/generations` with identical bounds (512/32/32768) in `predecessorsClear` and `executable-boot-boundary.js` | runtime boundary; `codex-continuation.js:29-72`, `executable-boot-boundary.js` | `revise` | Removed with the boundary (UR scope 2); SD confirms no remaining generation walk in the handoff store |
| problem: local `linkedPath` in `executable-boot-boundary.js` duplicates `hasSymlinkComponent` | `executable-boot-boundary.js` (added in ae7f971c) | `warn` | Disappears with the module |
| trade-off: version rule instead of boot boundary; a still running development state of #84 (schema 1) could start a second continuation within 10 minutes | compatibility boundary; `codex-continuation.js` record format; revision checks of the Run state | `warn` | Accepted by the owner in the UR; detail below |
| Reuse: the store's existing `foreign` path (block until mtime is older than the longest bound, then remove on access) already implements the version rule; only the schema-1 shortcut changes | `codex-continuation.js:126`, `current()` | `none` | Reuse; no new mechanism |
| Reuse: executable claims return to main's schema-1 body | `git show 6e166cab:packages/cli/lib/mcp-lifecycle/package.js` | `none` | Reuse; no new claim format |

### Retained Debt Detail (only when applicable)

- finding: trade-off: version rule instead of boot boundary
- rationale: Only unreleased development states of #84 use another handoff rule; released versions never write handoff records. Revision checks keep Run data consistent even if a second continuation starts.
- accountable_owner: Arndt Gold
- mitigation: Records of any other `schema_version` block Companion starts for their Run until they are 10 minutes old; the Run's revision check rejects a stale second write.
- review_date_or_exit_condition: Exit when #84 is merged and no development state of #84 with schema-1 handoff records runs any more; the native Codex continuation qualification re-record (follow-up) confirms the behavior on a native host.

## Mode / Slice Decision

- decision: `structured_slice`
- required_next_gate: `PRD`
- scope_reason: `bounded_structured_slice`. One coherent outcome (Companion continuation without a boot precondition, coexistence via record format version) with known owners. It touches the runtime/host boundary, but only to remove unreleased mechanisms, and needs no rollout, migration or consumer coordination. Rejected alternatives: `verified_change` is ineligible because the change spans several canonical owners (Core store, launcher and installer, runtime inventory, Companion UI) and the contract change chain; `structured_delivery` is not required because no full-depth trigger applies (see Structured Depth Evidence).
- evidence: This review; UR; tags and main checked for `system-boot.js` and `codex-continuation.js`; claim retention reads presence only; `git diff 6e166cab..HEAD`.
- transparency_note: PRD, SD and TP stay short and cover only this slice. Brownfield Analysis before CD+Tests verifies the exact file list against SD.

## Structured Depth Evidence

- depth_policy_version: `1`
- depth_facts_status: `complete`
- primary_reason_code: `bounded_structured_slice`
- decisive_full_depth_triggers: none. Authority/policy/security: unchanged (no permission or trust boundary; the boundary was a coexistence check, not an authority). Architecture/runtime: a start precondition is removed and the existing store rule is reused; no new execution, concurrency or recovery boundary. Persistence/migration: no schema change; handoff records stay schema 2, claims return to main's schema 1, the checkpoint file stays tolerated. External/public contract: none of the changed formats or fields is released. Release/cross-host: no own rollout; the same code serves Claude and Codex launchers and ships with the stack. Consumer coordination: only the three stacked PRs, merged up as usual.
- rejected_alternative: `structured_delivery` (no evidenced full-depth trigger); `verified_change` (more than one canonical owner).
- missing_or_conflicting_facts: none
- depth_evidence_refs: this review (Existing-System View, Architecture Impact); UR sections 3-7; `git tag --contains dc68ef35` and `git tag --contains 55ed4929` both empty; `git merge-base --is-ancestor 55ed4929 origin/main` false.

| check_id | result | evidence |
|---|---|---|
| coherent_outcome | `pass` | One outcome with UR acceptance signals: continuation without restart on all hosts, version rule for unknown records |
| authority_boundary | `pass` | Source of truth stays `codex-continuation.js`; no permission, trust or policy boundary is added or removed |
| owner_consumer_coordination | `pass` | Owners named above; consumers are the stacked PRs #85 and #86, coordinated by the usual merge-up |
| full_depth_impacts_absent | `pass` | No released format or field changes; no migration, no external API or public CLI change, no separate release |
| migration_propagation_bounded | `pass` | Propagation is the merge-up to #85/#86 plus build, payload baseline and compatibility record; leftover schema-2 claims and checkpoint files stay harmless |
| failure_recovery_local | `pass` | Reverting the commits restores the boundary; unknown handoff records age out after 10 minutes |
| independently_acceptable | `pass` | Acceptance signals are testable locally; the native qualification re-record is a named follow-up, not a prerequisite |

## PRD / SD Open Questions

| Question | Required gate | Impact |
|---|---|---|
| Exact admission signature after removal (drop `runtimeRoot` and `bootId` options) and whether `inspect` returns `ready` directly when no record exists | `SD` | `warn` |
| Where `EXECUTABLE_BOOT_BOUNDARY_NAME` lives after the module is removed (local constant in `plugin-runtime.js`) | `SD` | `warn` |
| Whether the CLI test script keeps a renamed or removed entry for `executable-boot-boundary-test.js` | `TP` | `warn` |

## Context Graph Impact

- context_graph_impact: `none`
- context_graph_refs: none (the repository has no Context Graph; `.agdf` contains only `control`)
- context_graph_required_action: `none`
- context_graph_gate_effect: `none`
- context_graph_evidence: `ls .agdf` lists only `control`.

## Next Permissible Step

- next_allowed_action: Draft the PRD for this structured slice.
- forbidden_until_then: SD, TP and any source change.

## Quality Outlook

- quality_outlook: Good. The slice removes code (about 330 lines of module and test plus pass-through) and reuses an existing store rule. Main risks are missed references in generated runtime outputs and inventories, and baseline/compatibility conflicts on merge-up; both are caught by runtime integrity, package contents and compatibility checks.
