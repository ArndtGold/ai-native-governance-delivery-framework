# Brownfield Review: AGDF hero video

Gate: Brownfield Review
Type: Brownfield Review
Mode: post_ur_review
Status: done

## Run

- run_id: run-d5fcca02-f42d-4c36-8197-cc5f42d04aea
- related_ur: .agdf/control/runs/run-d5fcca02-f42d-4c36-8197-cc5f42d04aea/documents/UR.md
- current_gate: Brownfield Review
- reviewer: Codex
- reviewed_at: 2026-12-16

## Objective

Use the approved 12.25-second MP4 in the existing homepage hero.

## UI / UX Impact Routing

- delivery_context: brownfield
- ui_ux_impact: low
- ui_ux_impact_reason: The existing Formula 1 explanation gains illustrative media with ordinary inline controls. Visitors follow the same reading and navigation paths. Muted start, manual playback and optional sound are specified in the approved UR.
- ux_intent_definition_required: no
- ux_intent_definition_result: not_applicable

## Existing-System View

| Area | Existing owner or artefact | Evidence | Impact |
|---|---|---|---|
| Product semantics | pages/src/data/site.ts | The copy describes the human decision and already uses the racing analogy. | none |
| Source of truth | pages/src/pages/index.astro | The only homepage hero pairs copy and actions with a logo panel. The separate header and metadata still use logo.png. | low |
| Runtime path | pages/astro.config.mjs | Astro emits static HTML and copies public assets. | low |
| UI / UX | pages/src/styles/global.css | Existing responsive grid, focus styles and motion preference apply. Reserve the frame and rely on native controls. | low |
| Persistence / data | pages/public/assets/agdf.mp4 | A supplied public clip replaces the prior file at the same path. | none |
| Tests / QA | pages/scripts/landing-page-test.mjs | Built HTML assertions protect links, copy and script-free delivery. Check the media and actual playback. | low |
| Release / operations | pages/wrangler.jsonc | The standard static build already ships this asset directory. | none |

## Architecture Impact

- architecture_relevance: architecture-not-applicable
- architecture_impact: none
- architecture_reason: Local static content uses browser playback and existing responsive layout. Ownership, deployment and service boundaries stay intact.
- architecture_evidence: pages/src/pages/index.astro, pages/astro.config.mjs, pages/src/layouts/BaseLayout.astro
- architecture_missing_evidence: none
- architecture_next_owner_and_action: Website maintainer verifies the generated page.

## Reuse And Parallel-Structure Risk

| Finding | Evidence | Risk | Required action |
|---|---|---|---|
| The large logo occupies the intended slot. | index.astro home section | none | Replace that panel in the existing grid and retain header identity. |
| Playback permission, motion preference and loading can vary. | Browser controls and the existing landing script check | warn | Keep manual controls, a still image and the existing text available. Exercise narrow and wide layouts. |

## Design evidence

The AGDF maintainer owns brand intent for AGDF communication in .agdf/control/BRAND.md, registered in .agdf/control/SOT_REGISTRY.md, sha256:960aeb2f12e3e17fea2fb8309045c76fb7b4c6d037f6cd62d59ecbbcf204d6f9. Apply Calm information hierarchy and Permitted next action by retaining the headline, installation and GitHub links, avoiding automatic sound and checking that the frame and playback controls remain usable at narrow widths. Decision clarity is conveyed by the human decision and visible release cue in the supplied clip.

## Mode / Slice Decision

- decision: verified_change
- required_next_gate: Verified Change Execution
- scope_reason: One static Astro homepage owns this bounded media substitution. The supplied clip, local playback markup, associated styling, accessibility assets and landing assertions are scoped to that page and can be verified by build, asset identity and browser checks. Its two primary actions are unchanged.
- evidence: The candidate page, assets, stylesheet and landing checks are clean at 0ab28b49b8e65558e8935936c79490c9c0542664. The only untracked paths belong to this Run. Validate with npm --prefix pages run test:landing, verify the approved asset SHA-256 and exercise playback. The static build directory is ignored.
- transparency_note: A user-visible substitution needs a verified record. Escalate to structured_slice if local proof or scope fails.

## Structured Depth Evidence

- depth_policy_version: 1
- depth_facts_status: not_applicable
- primary_reason_code: verified_change
- decisive_full_depth_triggers: none
- rejected_alternative: quick_task lacks the bounded media validation record.
- missing_or_conflicting_facts: none
- depth_evidence_refs: pages/src/pages/index.astro, pages/scripts/landing-page-test.mjs

## Context Graph Impact

- context_graph_impact: none
- context_graph_refs: none
- context_graph_required_action: none
- context_graph_gate_effect: none
- context_graph_evidence: Existing website ownership and delivery boundaries apply. This media change is local to the page.

## Next Permissible Step

- next_allowed_action: Capture compact eligibility for the approved source paths.
- forbidden_until_then: Implementation

## Quality Outlook

- quality_outlook: Check clip identity, native muted playback, sound control, pausing, replay and responsive layout in the built page.
