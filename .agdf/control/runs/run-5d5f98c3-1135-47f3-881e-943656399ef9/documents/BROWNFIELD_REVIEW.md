# Brownfield Review: Meet PIT on the AGDF homepage

Gate: Brownfield Review
Type: Brownfield Review
Mode: post_ur_review
Status: done

## Run

- run_id: run-5d5f98c3-1135-47f3-881e-943656399ef9
- related_ur: .agdf/control/runs/run-5d5f98c3-1135-47f3-881e-943656399ef9/documents/UR.md
- current_gate: Brownfield Review
- reviewer: Codex
- reviewed_at: 2026-12-18

## Objective

Make PIT discoverable immediately after How it works. Keep Speed meets control. as the opening film. A visitor can read how PIT helps, choose one of the two supplied films and find the correct instructions for their host.

- current_coverage: partially_done. The site has a working pattern for the opening film. The six approved PIT files exist outside Pages. There is no PIT section, navigation item or language choice in the current page.
- reuse_strategy: extend the existing page content, responsive navigation, media delivery and checks. Keep player state local to the feature.
- review_decision: pass

## UI / UX Impact Routing

- delivery_context: brownfield
- ui_ux_impact: medium
- ui_ux_impact_reason: Visitors gain a new destination, an explicit playback action and a choice of language that affects audio, poster and captions. They need a clear next action when playback fails. The page cannot change an AGDF run.
- ux_intent_definition_required: yes
- ux_intent_definition_result: pending until the required UX Intent Definition is recorded before PRD readiness. No preview requested.

## Existing-System View

| Area | Existing owner or artefact | Evidence | Impact |
|---|---|---|---|
| Product semantics | INSTALL.md, packages/core/lib/control-inspect/cockpit-contract.js | INSTALL.md lines 1110–1149 and 1223–1247 explain the optional Claude module and toggle. The Codex companion view at line 50 reads the project. Humans decide. | low |
| Source of truth | pages/src/data/site.ts and UR §6 | Shared navigation and English copy. The two MP4, JPG and VTT sets are already supplied. The local paths cannot be public dependencies. | low |
| Runtime path | pages/astro.config.mjs, pages/worker.mjs, pages/wrangler.jsonc | Build size, Worker selection and request handling target /assets/agdf.mp4 only. | medium |
| UI / UX | pages/src/pages/index.astro lines 10–82 and 176–205 | A fixed header switches at md. The full brand appears from sm. A fifth link risks crowding. The hero separates motion preferences. The new destination belongs before outcomes. | medium |
| Persistence / data | Static Astro output and public media | No account, stored preference or data model required. | none |
| Tests / QA | pages/scripts/landing-page-test.mjs and pages/scripts/video-range-test.mjs | Seven sections, six secondary headings, negative fixtures and a 2200-word limit. Range tests assert one path and one build size. | medium |
| Release / operations | pages/package.json and pages/wrangler.jsonc | Local build and verification only. No deployment, hosting change or host rollout. | low |

## Architecture Impact

- architecture_relevance: relevant
- architecture_impact: low
- architecture_reason: The existing static asset contract must apply to the two new files without changing range semantics or unrelated routing.
- architecture_evidence: The film-headers hook adds X-Asset-Size. run_worker_first selects requests. The Worker serves GET and HEAD with range and If-Range handling and delegates unrelated requests.
- architecture_missing_evidence: none
- architecture_next_owner_and_action: Pages solution design will align the three explicit paths and their checks. Preserve the existing hero and asset binding.

## Reuse And Parallel-Structure Risk

| Finding | Evidence | Risk | Required action |
|---|---|---|---|
| problem — only one film has the complete path for seeking | Astro build hook, Worker filmPath, Wrangler assets and range tests share that assumption | warn | Pages SD extends the existing path and tests all three sizes, valid and unsatisfiable ranges, validators and passthrough. |
| problem — independent media controls could play competing audio or show stale captions | index.astro has motion-specific hero video elements. Both new MP4s have embedded captions and matching VTTs. | warn | Pages UX and SD keep one effective PIT language and one playing film. Check visible captions, switching, focus and failure recovery. |
| problem — setup advice can overstate availability | INSTALL.md distinguishes hosts and module availability. The existing Codex view and Claude panel own actual state. | warn | Pages PRD distinguishes the two paths. Reuse host guidance and keep instructions independent of playback. |

## Mode / Slice Decision

- decision: structured_slice
- required_next_gate: PRD
- scope_reason: bounded_structured_slice — One reversible Pages feature adds language selection and two films to the existing playback contract. Quick Task and Verified Change cannot cover new interaction and coordinated page, build and Worker changes. Full delivery is unwarranted because the same site owns the paths, rollback and tests, with no change to approvals, host APIs, persistent data or deployment.
- evidence: UR §§3–7, the existing-system view and seven checks below.
- transparency_note: Complete UX analysis before PRD. Keep PRD, SD and TP scoped to this site feature. No implementation permission follows from this review.

## Structured Depth Evidence

- depth_policy_version: 1
- depth_facts_status: complete
- primary_reason_code: bounded_structured_slice
- decisive_full_depth_triggers: none
- rejected_alternative: structured_delivery would add depth beyond the single site and its existing serving path. No migration, release plan, changed external contract or separate host work is required.
- missing_or_conflicting_facts: none
- depth_evidence_refs: UR.md §§3–7, pages/src/pages/index.astro, pages/src/data/site.ts, pages/astro.config.mjs, pages/worker.mjs, pages/wrangler.jsonc, INSTALL.md, pages/scripts/landing-page-test.mjs, pages/scripts/video-range-test.mjs

| check_id | result | evidence |
|---|---|---|
| coherent_outcome | pass | UR §5 gives one visitor journey from the navigation link to understanding PIT, optional playback and host instructions. |
| authority_boundary | pass | The site explains the human decision. INSTALL.md and the Cockpit retain all host behavior. No plugin access or approval control is introduced. |
| owner_consumer_coordination | pass | The same Pages build supplies the HTML, local assets, sizes and Worker routes. Neither host consumes new data. |
| full_depth_impacts_absent | pass | The normal static build and existing byte responses suffice. No new service, permanent state, policy, protocol, CLI, cross-host activation or rollout. |
| migration_propagation_bounded | pass | Additional local files and page content propagate through the current build. Removing the additions restores the original single film path without data migration. |
| failure_recovery_local | pass | A visitor can retry a failed film or read the instructions. No external operation or project state needs repair. |
| independently_acceptable | pass | A local build, navigation and playback exercises, source comparisons and range checks can establish the page result independently of a deployment. |

## PRD / SD Open Questions

| Question | Required gate | Impact |
|---|---|---|
| How will focus, captions and the current position behave on a language change or retry? Resolve in UX and state the expected behavior in PRD. | PRD | warn |
| How will responsive navigation and the existing explicit film routes stay consistent? | SD | warn |

## Context Graph Impact

- context_graph_impact: link_only
- context_graph_refs: .agdf/control/CONTEXT_GRAPH.md#CG-BRAND-GUIDED-UX
- context_graph_required_action: link
- context_graph_gate_effect: none
- context_graph_evidence: [Brand-guided UX](../../../CONTEXT_GRAPH.md#cg-brand-guided-ux) already covers the AGDF maintainer’s .agdf/control/BRAND.md, SHA-256 960aeb2f12e3e17fea2fb8309045c76fb7b4c6d037f6cd62d59ecbbcf204d6f9. Reuse decision clarity and visible uncertainty. No owner changes.

## Next Permissible Step

- next_allowed_action: Record the required UX Intent Definition, then prepare the bounded PRD for review.
- forbidden_until_then: No downstream approval, solution design, implementation or publishing.

## Quality Outlook

- quality_outlook: Keep the seven original destinations in order, add PIT, retain the word limit and negative tests. Check desktop, tablet and mobile widths, keyboard, reduced motion, retry, mutually exclusive playback and all three range responses. Local results cannot prove production delivery or native host behavior.
