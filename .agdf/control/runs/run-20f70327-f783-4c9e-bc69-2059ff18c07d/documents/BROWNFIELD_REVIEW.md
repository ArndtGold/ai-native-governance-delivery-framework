# Brownfield Review: Prepare and validate AGDF 0.34.0

Gate: Brownfield Review
Type: Brownfield Review
Mode: post_ur_review
Status: done

## Run

- run_id: run-20f70327-f783-4c9e-bc69-2059ff18c07d
- related_ur: .agdf/control/runs/run-20f70327-f783-4c9e-bc69-2059ff18c07d/documents/UR.md
- current_gate: Brownfield Review
- reviewer: Codex
- reviewed_at: 2026-12-26

## Objective

Prepare a local 0.34.0 candidate from 8a1a3acd7e47c16bf233a68dfb430b16fb8c3460 in the assigned release checkout. The maintainer approved UR version 1. This revision of main contains only the PR #104 merge since agdf-v0.33.1. The source tree matches the PR head, but the package versions still identify 0.33.1.

## UI / UX Impact Routing

- delivery_context: brownfield
- ui_ux_impact: low
- ui_ux_impact_reason: The existing Pages version label and installation and release text change. Navigation, decisions, startup and recovery remain unchanged. No preview was requested.
- ux_intent_definition_required: no
- ux_intent_definition_result: not_applicable

## Existing-System View

| Area | Existing owner or artefact | Evidence | Impact |
|---|---|---|---|
| Product semantics | PR #104, its QA report and OR | Already integrated and reviewed. Preserve the limits on native evidence. | none |
| Source of truth | RELEASE.md and scripts/release/version-coherence.js | A single command maintains the coupled files, including pages/src/data/site.ts. | low |
| Runtime path | packages/cli, packages/core, packages/mcp-server | The three published packages and private Core retain their existing interfaces and dependency choices. | none |
| UI / UX | README.md, INSTALL.md, docs/releases/, Pages | Extend the candidate guidance and keep the distinction from npm latest. | low |
| Persistence / data | scripts/release/profile-history.js | Add the current version under the existing distribution contract. No Run or installation migration. | low |
| Tests / QA | packages/cli/package.json, scripts/host-compatibility and evals/request-activation | New version identity affects generated evidence. Prior checks cover the merged behavior only. | low |
| Release / operations | scripts/set-version.mjs and scripts/release-bump.js | Use existing registry guards, transactional version update and exact tag lineage. No rollout, workflow edit or publication. | low |

## Architecture Impact

- architecture_relevance: architecture-not-applicable
- architecture_impact: none
- architecture_reason: Local metadata propagation uses the existing package and documentation owners. Neither interface nor authority changes. Dependency assessment is read-only.
- architecture_evidence: No changes to the release scripts, CI workflows, package contracts or distribution catalogue between agdf-v0.33.1 and the merged baseline. The existing five-profile-v1 mapping covers 0.33.1.
- architecture_missing_evidence: none
- architecture_next_owner_and_action: Stop and reassess scope if the release tool reports a new distribution contract or a dependency change becomes necessary.

## Reuse And Parallel-Structure Risk

| Finding | Evidence | Risk | Required action |
|---|---|---|---|
| Release machinery fully present, candidate not prepared | scripts/release/version-bump.js and RELEASE.md | warn | Reuse the version command. Validate the actual generated archives and profile history. |
| Evidence is version sensitive | evals/request-activation/manifest.json includes the plugin definition. The Copilot profile has a measured byte ceiling. | warn | Recompute affected inputs and inspect any size difference before accepting it. Preserve all prior evidence. |
| Existing dependency advisories | MCP lockfile audit shows four findings, two high with development dependencies omitted. | warn | Assess actual dependency paths and release consequences separately. No dependency changes or risk acceptance here. |

## Mode / Slice Decision

- decision: quick_task
- required_next_gate: none
- scope_reason: Bounded operational preparation of one already integrated version using unchanged tooling, followed by local checks and a release impact assessment. No behavior, workflow, host policy, dependency update or publication is in scope.
- evidence: Approved UR sections 3–5, RELEASE.md, scripts/release-bump.js, scripts/release/version-coherence.js and the clean release branch at 8a1a3acd7. The previous tag resolves to 07a7d636c. The new version has no local tag.
- transparency_note: Compact Delivery is sufficient for existing operations and updated descriptions. A new product design or release contract would require separate routing. Do not treat preparation as release authorization.

## Structured Depth Evidence

- depth_policy_version: 1
- depth_facts_status: not_applicable
- primary_reason_code: not_applicable
- decisive_full_depth_triggers: none
- rejected_alternative: verified_change requires a single canonical owner. The release spans existing metadata and authored guidance.
- missing_or_conflicting_facts: none
- depth_evidence_refs: RELEASE.md and approved UR

| check_id | result | evidence |
|---|---|---|
| coherent_outcome | not_applicable | Local preparation selected before structured depth. |
| authority_boundary | not_applicable | No permission change. |
| owner_consumer_coordination | not_applicable | Existing version command. |
| full_depth_impacts_absent | not_applicable | No new release mechanism. |
| migration_propagation_bounded | not_applicable | Existing catalogue path. |
| failure_recovery_local | not_applicable | Isolated checkout and existing release transaction. |
| independently_acceptable | not_applicable | Locally testable output. |

## PRD / SD Open Questions

| Question | Required gate | Impact |
|---|---|---|
| Which existing advisories affect released artifacts? Record the evidence and any separately required decision before publication. | none | warn |

## Context Graph Impact

- context_graph_impact: none
- context_graph_refs: none
- context_graph_required_action: none
- context_graph_gate_effect: none
- context_graph_evidence: The existing CG-QUALITY-CONTRACT already carries the review policy. A version change adds no invariant.

## Next Permissible Step

- next_allowed_action: Prepare the local candidate, validate the affected artifacts and review the resulting diff.
- forbidden_until_then: No release, VCS publication, dependency upgrade or benchmark work.

## Quality Outlook

- quality_outlook: Check exact version and profile history, generated evidence, archives, runtime integrity, Pages build, review guidance and candidate claims. Keep broader CI on its actual revision.
