# Brownfield Review: Fix regressions from PR #96 in lock reclaim, archive recovery and Git repository detection

Gate: Brownfield Review
Type: Brownfield Review
Mode: `post_ur_review`
Status: `done`

## Run

- run_id: run-50ea0f4f-4d5e-42e6-b99d-c1de367db8ac
- related_ur: .agdf/control/runs/run-50ea0f4f-4d5e-42e6-b99d-c1de367db8ac/documents/UR.md
- current_gate: Brownfield Review
- reviewer: Claude (agent, code review of PR #96 on 2026-12-21)
- reviewed_at: 2026-12-21

## Objective

Size and route the approved UR: restore five behaviors that PR #96 (merge 10baa5b5) regressed in shared Core primitives (Git marker detection, concurrent lock reclaim, orphan reclaim-guard check, interrupted archive recovery, zero inode identity) without weakening the ownership proofs PR #96 introduced.

## UI / UX Impact Routing

- delivery_context: `brownfield`
- ui_ux_impact: `none`
- ui_ux_impact_reason: All five changes are internal Core and CLI behavior (file locks, archive reconciliation, repository detection). No screen, wording or interaction of Cockpit, Companion or chat presentations changes; only error classifications return to their 0.32.0 values.
- ux_intent_definition_required: `no`
- ux_intent_definition_result: `not_applicable`

## Existing-System View

| Area | Existing owner or artefact | Evidence | Impact |
|---|---|---|---|
| Product semantics | Approved UR of this Run; PR #96 commit messages b699321d, cbd1603d, 447a85b0 | UR Scope and Non-Goals; behavior before PR #96 in d29e530e | `low` |
| Source of truth | `packages/core/lib/owned-file-lock.js`, `packages/core/lib/control-state/run-archive-ownership.js`, `packages/core/lib/repository-context-reader.js`, `packages/cli/lib/repository-context.js` | `git diff d29e530e 10baa5b5` on these files | `medium` |
| Runtime path | Lock acquisition and reclaim (`withOwnedFileLock`, `reclaimAbandonedLock`, `retireInspector`, `tryGuard`), archive staging and recovery (`stageArchiveFiles`, `reconcileArchive` called from `run-step-transaction.js`), executor release in `packages/mcp-server/src/worker.js` | Call sites: `withOwnedFileLock` used by run writers, planned entries, companion stores, installers and MCP lifecycle (about 20 callers); `reconcileArchive` only from `run-step-transaction.js` | `medium` |
| UI / UX | none | No UI file in scope | `none` |
| Persistence / data | On-disk lock records, reclaim guards (`.reclaim`, `.agdf-i-*`, `.agdf-c-*`), archive `.proof` witnesses and `index.json` | Formats stay unchanged (UR Non-Goals); only recognition and cleanup of states the same code already writes | `low` |
| Tests / QA | `packages/core/test/run-lock-test.js`, `packages/core/test/task-target-resolution-test.js`, `packages/core/test/run-command-revision-test.js`, `packages/mcp-server/test/worker-lock-release.test.js`; CI stages `transactions` and core domains in `scripts/verify-ci.mjs` and `scripts/ci-test-domains.mjs` | Existing suites already contain checkpoint-based interruption and lock-holder fixtures | `medium` |
| Release / operations | 0.33.0 source candidate; Copilot payload budget `plugins/agdf/meta/copilot-payload-baseline.json` (no headroom left), host compatibility source fingerprint | Release commit 191d5412 records 0 bytes of reserve | `low` |

## Architecture Impact

- architecture_relevance: `relevant`
- architecture_impact: `low`
- architecture_reason: The fixes change failure and recovery behavior inside two shared Core primitives (owned file lock, archive ownership) and the repository marker reader. Module boundaries, exported signatures, record formats and callers stay unchanged.
- architecture_evidence: Exports of `owned-file-lock.js` (`atomicWrite`, `fileIdentity`, `withOwnedFileLock`, `releaseAbandonedOwnedLock`, `releaseAbandonedGuard`, `isLockTransient`) and `run-archive-ownership.js` (`stageArchiveFiles`, `reconcileArchive`) keep their signatures; `resolveRepositoryContextByMarker` keeps its result shape.
- architecture_missing_evidence: `none`
- architecture_next_owner_and_action: SD defines per finding the ownership proof that permits each relaxation (same operation, abandoned owner or absent file) and the retry classification.

## Reuse And Parallel-Structure Risk

| Finding | Evidence | Risk | Required action |
|---|---|---|---|
| Reuse existing checkpoint hooks for interruption tests instead of new injection seams | `atomicWrite` and `stageArchiveFiles` already pass `checkpoint` callbacks; `run-lock-test.js` uses them | `none` | Use the existing checkpoint parameter; add an adapter only where no checkpoint exists (for example a stat injection for `ino` 0) |
| trade-off: relaxing ownership checks could reopen the risks PR #96 closed | `reconcileArchive` and the orphan check deliberately fail closed | `warn` | SD must name for each relaxation the proof that the file belongs to the same operation or an abandoned owner; TP covers a foreign-file negative case per path |
| No parallel lock or archive implementation | All fixes stay in the existing owners listed above | `none` | Do not introduce a second lock or recovery module |

## Mode / Slice Decision

- decision: `structured_slice`
- required_next_gate: `PRD`
- scope_reason: bounded_structured_slice. One coherent outcome (restore five regressed behaviors of shared Core primitives) with one owner (Core) and unchanged interfaces and formats. Rejected alternatives: quick_task, because the change spans several files and alters persisted-state recovery and concurrency behavior, which exceeds the narrow code-fix criterion; structured_delivery, because no public contract, record format, migration, release plan or cross-host coordination changes.
- evidence: UR Scope and Non-Goals; `git diff d29e530e 10baa5b5` for the five affected owners; caller analysis of `withOwnedFileLock` and `reconcileArchive`; CI wiring in `scripts/verify-ci.mjs`.
- transparency_note: The fixes restore 0.32.0 behavior for the named cases. They must not remove protections against removing live or foreign files; SD and TP make this explicit.

## Structured Depth Evidence

- depth_policy_version: `1`
- depth_facts_status: `complete`
- primary_reason_code: bounded_structured_slice
- decisive_full_depth_triggers: none
- rejected_alternative: structured_delivery (no external contract, format, migration, release or cross-host change) and quick_task (multi-file recovery and concurrency semantics)
- missing_or_conflicting_facts: none
- depth_evidence_refs: UR sections 3, 4 and 6; this review's Existing-System View and Architecture Impact

| check_id | result | evidence |
|---|---|---|
| coherent_outcome | `pass` | One outcome: the five regressions from PR #96 no longer occur; acceptance signals in UR section 5 |
| authority_boundary | `pass` | No new trust, permission or security boundary; existing ownership proofs are kept and only extended to recognize own interrupted states |
| owner_consumer_coordination | `pass` | Single owner (Core); callers of the primitives keep their signatures and need no coordination |
| full_depth_impacts_absent | `pass` | No architecture boundary, persistent format, external API, public CLI, release or cross-host change; derived payload baseline only |
| migration_propagation_bounded | `pass` | No data migration; legacy leftover guards from 0.32.x are handled in place; propagation limited to the Copilot payload baseline and host compatibility fingerprint |
| failure_recovery_local | `pass` | Each fix is reversible by reverting the change; failure modes stay inside the lock and archive owners |
| independently_acceptable | `pass` | Each finding has its own regression test; no later work is a prerequisite |

## PRD / SD Open Questions

| Question | Required gate | Impact |
|---|---|---|
| For `ino` 0: fallback comparison (dev plus path plus content) or explicit unsupported-filesystem diagnosis? | `SD` | `revise` |
| Which proof marks an unrecorded temporary file or witness as belonging to the interrupted operation (deterministic temp name with operation id, content prefix match, identity in index)? | `SD` | `revise` |
| Retry classification for a live reclaim guard: no owner status or `live`? | `SD` | `warn` |
| Does the orphan guard check retire only abandoned current-format guards and otherwise ignore the file? | `PRD` | `warn` |

## Context Graph Impact

- context_graph_impact: `none`
- context_graph_refs: none (no node for owned file locks or archive ownership in `.agdf/control/CONTEXT_GRAPH.md`)
- context_graph_required_action: `none`
- context_graph_gate_effect: `none`
- context_graph_evidence: Search of `.agdf/control/CONTEXT_GRAPH.md` and `.agdf/control/SOT_REGISTRY.md` for lock, archive and repository-context entries returned no matching node.

## Next Permissible Step

- next_allowed_action: Draft the PRD for this structured slice from the approved UR.
- forbidden_until_then: Product code changes, tests and derived-file updates until PRD, SD and TP are approved.

## Quality Outlook

- quality_outlook: Good if each relaxation keeps an explicit ownership proof and every finding gets a regression test plus a foreign-file negative case. Main risk is reopening the protections of PR #96; second risk is the exhausted Copilot payload budget, which needs a documented baseline bump.