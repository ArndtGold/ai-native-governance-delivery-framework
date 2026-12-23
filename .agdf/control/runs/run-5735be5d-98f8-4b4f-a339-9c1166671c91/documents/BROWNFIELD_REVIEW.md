# Brownfield Review: Companion activity structure slice

Gate: Brownfield Review
Type: Brownfield Review
Mode: `post_ur_review`
Status: `done`

## Run

- run_id: run-5735be5d-98f8-4b4f-a339-9c1166671c91
- related_ur: .agdf/control/runs/run-5735be5d-98f8-4b4f-a339-9c1166671c91/documents/UR.md (approved, sha256:e63e370a0cf212f72551a6071b6b735ae82d0dc9c76f501da378b7a0c4e36292)
- current_gate: Brownfield Review
- reviewer: Claude (agent, brownfield-analysis)
- reviewed_at: 2026-11-17

## Objective

Size and route the approved UR "Close the remaining gaps in Companion turn activity". The maintainer chose to
deliver the structural items first (UR scope C10 to C13) as the first slice of this Run:

- C10: one source for the Codex Companion hook profile, used by the package build and the runtime integrity check.
- C11: a host-neutral owner for the activity policy, projected into the Claude Companion, so Core no longer imports
  a Claude host template through a dynamic top-level-await import.
- C12: one owned-lock wait helper shared by the Companion journal and the activity store.
- C13: symlink-safe reads of the Codex activity store on Windows.

The UR items A1 to A7 (concept limits), B8 and B9 (native host verification) and D14 to D16 (tests and process)
are not part of this slice. They need their own routing once this slice is delivered.

Code baseline: PR #80 branch `agdf/shared-companion-activity` at commit 0cf3f5ea (review fixes), checked out in
the worktree `.claude/worktrees/pr80-companion-activity`. The governance checkout (`feat/companion-planned-ur`
at aafa8d1f) does not contain PR #80 yet.

## UI / UX Impact Routing

- delivery_context: `brownfield`
- ui_ux_impact: `none`
- ui_ux_impact_reason: The slice only moves ownership and removes duplication. No user-facing capability, state,
  feedback or recovery behaviour of the Claude Companion pane or the Codex Cockpit card changes; existing display
  tests must pass unchanged.
- ux_intent_definition_required: `no`
- ux_intent_definition_result: `not_applicable`

The later slices for UR part A change visible behaviour and need their own UI/UX classification.

## Existing-System View

| Area | Existing owner or artefact | Evidence | Impact |
|---|---|---|---|
| Product semantics | Activity policy `plugins/agdf/host-templates/claude/companion/activity.mjs` | Exports workBinding, updateActivity, renewActivity, matchesActivity, selectActivity, quarantineActivity; behaviour stays identical in this slice | `none` |
| Source of truth | Same file is the de facto SoT, consumed by `register.mjs:19`, `view.mjs:5`, `packages/core/lib/companion/codex-activity.js:5-7` (dynamic import via `companionActivityURL`, `packages/core/lib/resources/binding.js:6`), `packages/control-ui/src/mcp/CompanionCard.tsx:3`, `packages/control-ui/src/companion-figure.d.ts:32`, `packages/core/test/companion-activity-test.js:3`; `.agdf/control/SOT_REGISTRY.md` has no entry for it | `medium` |
| Runtime path | Codex hook `plugins/agdf/host-templates/codex/companion-activity.mjs` imports the projected Core `codex-activity.js`; `scripts/core-projection.mjs:49,101` copies `activity.mjs` into projected Core and binds `companionActivityURL`; the Claude Companion must import no Core module (`register.mjs:5`, `scripts/sync-package-assets.js:639`, SDD-010) | `medium` |
| UI / UX | Claude Companion pane and Codex Cockpit Companion card | No visible change in this slice | `none` |
| Persistence / data | Codex activity store `<data>/companion/codex-activity.json` read by `load()` in `codex-activity.js:24-46`; `O_NOFOLLOW` is undefined on win32, so reads follow symlinks there; journal uses `isLink` checks in `packages/core/lib/companion/journal.js`; generic `hasSymlinkComponent`/`containedRegularFile` in `packages/core/lib/control-state/contained-file.js` | `low` |
| Tests / QA | `packages/core/test/companion-activity-test.js`, `codex-companion-activity-test.js`, `cockpit-session-test.js`; `packages/cli/scripts/claude-companion-*-test.js`, `runtime-integrity-layout-test.js`, `package-contents-test.js` (lists `generated/plugins/agdf/companion/activity.mjs`, `hooks/codex.json`, `hooks/companion-activity.mjs`), `portable-plugin-test.js`, `copilot-profile-test.js`; `npm run compatibility:record` | `medium` |
| Release / operations | Generated plugin layout from `scripts/sync-package-assets.js:658-674` and `scripts/core-projection.mjs`; exact Copilot payload baseline `plugins/agdf/meta/copilot-payload-baseline.json`; host compatibility manifest entry `evals/host-compatibility/manifest.json:51-57`; no separate rollout | `low` |

## Architecture Impact

- architecture_relevance: `relevant`
- architecture_impact: `medium`
- architecture_reason: The slice moves the ownership of the activity policy across the Core / Claude-host-template
  module boundary and changes how the policy is projected into the Claude Companion, the projected Core and the
  Control UI. The runtime behaviour, data format and external interfaces stay unchanged.
- architecture_evidence: `packages/core/lib/companion/codex-activity.js:5-7`; `packages/core/lib/resources/binding.js:6`;
  `scripts/core-projection.mjs:49,101`; `plugins/agdf/host-templates/claude/companion/register.mjs:5,19`;
  `plugins/agdf/scripts/check-runtime-integrity.mjs:1668-1672` (companion file list, Claude-only invariant);
  `scripts/cockpit-ui-build.mjs:29` (UI source digest); `evals/host-compatibility/manifest.json:51-57`.
- architecture_missing_evidence: `none`
- architecture_next_owner_and_action: SD decides the canonical location of the policy, the projection into the Claude
  Companion (which must keep importing no Core module) and the drift check for any copy; TP plans the propagation
  through package inventories, the Copilot baseline and compatibility evidence.

## Reuse And Parallel-Structure Risk

| Finding | Evidence | Risk | Required action |
|---|---|---|---|
| problem: Codex hook profile written out twice | `scripts/sync-package-assets.js:662-670` and `plugins/agdf/scripts/check-runtime-integrity.mjs:1338-1350` compare byte-identical JSON; the integrity script is self-contained and shipped as `generated/plugins/agdf/scripts/check-runtime-integrity.mjs` | `revise` | SD defines one source both can read without breaking the self-contained shipped integrity check |
| problem: Core imports a Claude host template through top-level await | `codex-activity.js:7`, `binding.js:6`, `core-projection.mjs:49,101`, compatibility manifest entry | `revise` | SD moves the canonical owner to a host-neutral place and replaces the dynamic import with a static one |
| problem: owned-lock wait loop exists twice | `packages/core/lib/companion/journal.js:61-78` and `packages/core/lib/companion/codex-activity.js:48-58` | `warn` | Extend `packages/core/lib/owned-file-lock.js` with one bounded wait helper and reuse it in both |
| problem: Windows read of the activity store follows symlinks | `codex-activity.js:28` uses `constants.O_NOFOLLOW`, undefined on win32 | `warn` | Reuse the existing link checks (`journal.js` isLink, `contained-file.js`) before or after open, without a new parallel helper |
| unresolved: second consumers of the policy path | `CompanionCard.tsx:3`, `companion-figure.d.ts:32`, `cockpit-ui-build.mjs:29`, `package-contents-test.js:43`, `check-runtime-integrity.mjs:1671` | `warn` | SD lists every consumer; the slice must leave no stale copy or second policy source |

No retained debt is accepted in this slice.

## Mode / Slice Decision

- decision: `structured_slice`
- required_next_gate: `PRD`
- scope_reason: bounded_structured_slice. The structure slice (UR C10 to C13) is one coherent outcome: a single owned
  activity policy, a single Codex hook profile source, one lock wait helper and symlink-safe store reads, with no
  behaviour change. No full-depth trigger applies: authority, persistence, external contracts and rollout stay
  unchanged, and the module boundary move is local to this repository and reversible. Rejected alternatives:
  `structured_delivery` for the whole UR now (parts A and B need host-native evidence and behaviour design that
  this slice does not depend on); `verified_change` (several canonical owners and an architecture boundary);
  `quick_task` (formal approved UR with an architecture boundary).
- evidence: this Brownfield Review, sections Existing-System View, Architecture Impact, Reuse And
  Parallel-Structure Risk and Structured Depth Evidence; approved UR section 3C and 5.
- transparency_note: The PRD, SD and TP cover only C10 to C13. UR parts A, B and D stay open in this Run and need
  their own slice routing after this slice is accepted; nothing in this slice claims them.

## Structured Depth Evidence

- depth_policy_version: `1`
- depth_facts_status: `complete`
- primary_reason_code: bounded_structured_slice
- decisive_full_depth_triggers: none
- rejected_alternative: structured_delivery for the complete UR; verified_change; quick_task (see scope_reason)
- missing_or_conflicting_facts: none
- depth_evidence_refs: Existing-System View and Reuse And Parallel-Structure Risk rows of this review; UR sections 3C and 5

| check_id | result | evidence |
|---|---|---|
| coherent_outcome | `pass` | One outcome: structural consolidation of the activity policy, hook profile, lock wait and store read; acceptance boundary given by UR section 5 (single hook source, no dynamic host-template import) plus unchanged behaviour tests |
| authority_boundary | `pass` | Authority stays with Core control and the existing host observers; the activity remains display-only (UR non-goal); no new trust, permission or policy boundary |
| owner_consumer_coordination | `pass` | Owners and consumers are all in this repository (Core, Claude Companion template, Codex hook, Control UI, package scripts, integrity check) and change in one branch without external cutover |
| full_depth_impacts_absent | `pass` | Runtime behaviour, store format, MCP and CLI interfaces, release process and host activation stay unchanged; the module move is internal and the generated layout keeps its shipped entry points |
| migration_propagation_bounded | `pass` | Propagation is deterministic through `scripts/sync-package-assets.js`, `scripts/core-projection.mjs`, package inventories, the Copilot baseline and `npm run compatibility:record`; reversible by reverting the slice |
| failure_recovery_local | `pass` | A failed slice is reverted on its branch; existing stores stay readable because the format does not change |
| independently_acceptable | `pass` | Accepted through UR section 5 structure signals and unchanged existing tests; parts A, B and D do not depend on it as an unknown prerequisite |

## PRD / SD Open Questions

| Question | Required gate | Impact |
|---|---|---|
| Where does the single activity policy live, and how does the Claude Companion receive it while importing no Core module (projected copy with drift check, or build-time copy)? | `SD` | `revise` |
| Where does the single Codex hook profile live so the self-contained, shipped integrity check and the package build both read it? | `SD` | `revise` |
| Which branch carries the slice: the PR #80 branch `agdf/shared-companion-activity` or a branch stacked on it? The governance checkout lacks PR #80. | `TP` | `warn` |
| Which derived artefacts change (package inventories, Copilot baseline, compatibility evidence) and in which order are they refreshed? | `TP` | `warn` |

## Context Graph Impact

- context_graph_impact: `link_only`
- context_graph_refs: .agdf/control/SOT_REGISTRY.md
- context_graph_required_action: `link`
- context_graph_gate_effect: `none`
- context_graph_evidence: The activity policy has no SoT entry yet; once SD fixes its owner, closeout adds one row to
  SOT_REGISTRY.md. No Context Graph node is needed for this slice.

## Next Permissible Step

- next_allowed_action: Draft the PRD for the structure slice (UR C10 to C13) and present it for `Approval: PRD`.
- forbidden_until_then: SD, TP and implementation of this slice; any work on UR parts A, B and D within this slice.

## Quality Outlook

- quality_outlook: Behaviour must stay identical; the existing activity, adapter, Cockpit and UI tests are the
  regression guard. Watch the exact Copilot payload baseline and the compatibility evidence, which change with any
  shared Core byte.
