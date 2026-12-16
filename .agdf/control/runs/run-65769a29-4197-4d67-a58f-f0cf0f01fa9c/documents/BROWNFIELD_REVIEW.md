# Brownfield Review: Video seeking and installation guidance

Gate: Brownfield Review
Type: Brownfield Review
Mode: post_ur_review
Status: done

## Run

- run_id: run-65769a29-4197-4d67-a58f-f0cf0f01fa9c
- related_ur: .agdf/control/runs/run-65769a29-4197-4d67-a58f-f0cf0f01fa9c/documents/UR.md
- current_gate: Brownfield Review
- reviewer: Codex
- reviewed_at: 2026-12-16

## Objective

Restore seeking in the existing homepage film and make the installation introduction agree with the commands below it. Distinguish the tested build, public site and actual publication source.

## UI / UX Impact Routing

- delivery_context: brownfield
- ui_ux_impact: low
- ui_ux_impact_reason: The native timeline already offers seeking. The two displayed commands already target Codex and Claude Code. The correction restores these expected actions without introducing a new choice, state, recovery path or permission.
- ux_intent_definition_required: no
- ux_intent_definition_result: not_applicable

## Existing-System View

| Area | Existing owner or artefact | Evidence | Impact |
|---|---|---|---|
| Product semantics | pages/src/pages/index.astro | The browser owns playback and timeline state. The same full MP4 already plays muted. | low |
| Source of truth | INSTALL.md, pages/src/data/site.ts | INSTALL.md maps codex and claude to Codex and Claude Code. Only the introduction incorrectly names Copilot for the displayed examples. | low |
| Runtime path | pages/wrangler.jsonc, pages/astro.config.mjs | Wrangler serves the Astro dist directory as assets without a request handler. A two-byte request received the entire clip in both the local Workers server and production. | medium |
| UI / UX | pages/src/pages/index.astro | Reuse the native controls, responsive frame, motion preferences, poster, captions and installation link. No new UI or client state is needed. | low |
| Persistence / data | pages/public/assets/agdf.mp4 | The public and local 6,933,136-byte files have the same digest. Keep one asset. | none |
| Tests / QA | pages/scripts/landing-page-test.mjs | The current assertions cover the player markup and command strings. They cannot distinguish a whole-file response from successful partial playback or detect the incorrect introduction. | medium |
| Release / operations | pages/wrangler.jsonc | The agdf deployment is the repository target. No publication trigger was identified in .github/workflows. Live content matches the video while PR #91 remains open. | low |

## Architecture Impact

- architecture_relevance: relevant
- architecture_impact: low
- architecture_reason: Serving byte ranges requires the first request-time logic in this otherwise assets-only project. Worker invocation limits matter for the film. Keep the change local to the same deployment, existing asset and path.
- architecture_evidence: pages/wrangler.jsonc, pages/src/pages/index.astro, pages/public/assets/agdf.mp4, https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/#range-requests
- architecture_missing_evidence: The website operator can confirm the production version and its publication trigger. Local Wrangler authentication expired. This affects production attribution, not the reproduced local defect.
- architecture_next_owner_and_action: The website owner should specify partial-content handling limited to the MP4, verify requests against the Workers delivery path and verify production separately.

## Reuse And Parallel-Structure Risk

| Finding | Evidence | Risk | Required action |
|---|---|---|---|
| problem — the complete clip is buffered but the timeline cannot move | On the live page the browser reported buffered 0–12.25 and seekable 0–0. Both live and Wrangler 4.114.0 local returned HTTP 200 and 6,933,136 bytes for bytes=0-1. Astro preview returned 206 and two bytes. | warn | Keep the current clip, native player and URL. Correct only its delivery and test exact response bytes and real seeks. |
| trade-off — per-request execution has limits | The current asset-only setup uses no custom server code. Cloudflare documents request accounting and quota behavior for worker-first paths. | warn | Limit processing to the film. Verify normal site delivery and isolate failures. No second media store or separate release system is needed. |
| Incorrect agent label | pages/src/data/site.ts and INSTALL.md | warn | Correct the introduction and check it alongside both commands and the alternatives link. |

## Design evidence

The AGDF maintainer owns .agdf/control/BRAND.md, registered in .agdf/control/SOT_REGISTRY.md, sha256:960aeb2f12e3e17fea2fb8309045c76fb7b4c6d037f6cd62d59ecbbcf204d6f9. Decision clarity and Permitted next action require the native timeline and displayed frame to agree, and each named agent to correspond to a visible command. Source visibility keeps the installation guide reachable. Verify the public behavior separately.

## Mode / Slice Decision

- decision: structured_slice
- required_next_gate: PRD
- scope_reason: bounded_structured_slice: The existing static deployment needs request handling for the video path and a correction to the homepage copy. The first request-time code affects how this asset is served and metered, ruling out compact execution. One reversible change within the current site suffices. Full delivery is unnecessary because the address, standard HTTP semantics, storage, installer, release policy and other asset routes remain unchanged.
- evidence: .agdf/control/runs/run-65769a29-4197-4d67-a58f-f0cf0f01fa9c/documents/BROWNFIELD_REVIEW.md, pages/wrangler.jsonc, pages/src/data/site.ts, INSTALL.md
- transparency_note: Quick Task and Verified Change exclude this server execution change. Keep subsequent artefacts limited to the two defects and their regression checks.

## Structured Depth Evidence

- depth_policy_version: 1
- depth_facts_status: complete
- primary_reason_code: bounded_structured_slice
- decisive_full_depth_triggers: none
- rejected_alternative: structured_delivery would add unnecessary breadth. Standard video requests use the same path and source in the same deployment, with no coordinated activation or migration.
- missing_or_conflicting_facts: none
- depth_evidence_refs: .agdf/control/runs/run-65769a29-4197-4d67-a58f-f0cf0f01fa9c/documents/UR.md, pages/wrangler.jsonc, pages/astro.config.mjs, pages/src/pages/index.astro, pages/src/data/site.ts, INSTALL.md

| check_id | result | evidence |
|---|---|---|
| coherent_outcome | pass | Visitors can inspect the existing film and follow the two installation examples on the same homepage. |
| authority_boundary | pass | The website owns asset delivery and copy. INSTALL.md continues to own the command mapping. There is no new approval, permission or installer behavior. |
| owner_consumer_coordination | pass | Existing browsers and the static site use the same URL. No external consumer needs a version change or coordinated cutover. |
| full_depth_impacts_absent | pass | The only runtime adjustment concerns delivery of one local file by the existing Workers project. It needs no new protocol, public API, service, persistent data, release policy or cross-host orchestration. |
| migration_propagation_bounded | pass | The unchanged file and corrected text use the current build and site deployment. No data migration or second distribution path. |
| failure_recovery_local | pass | Revert the affected route and copy together within this site. Whole playback remains the baseline. No data repair is involved. |
| independently_acceptable | pass | Exact HTTP responses and rendered copy can be checked locally with Wrangler. Public verification can repeat those checks independently after publication. |

## PRD / SD Open Questions

| Question | Required gate | Impact |
|---|---|---|
| How are partial responses, unsupported requests and full playback tested while leaving other assets on their standard path? | SD | warn |
| Which publication supplied the live version? Preserve the uncertainty until the website operator can confirm it. | none | warn |

## Context Graph Impact

- context_graph_impact: none
- context_graph_refs: none
- context_graph_reconciliation: not_applicable
- context_graph_required_action: none
- context_graph_gate_effect: none
- context_graph_evidence: No control or installer ownership changes. Reproduction evidence belongs with this website repair.
- memory_target: scope_artifact
- memory_reason: These observations concern the current video and website delivery path.
- memory_refs: .agdf/control/runs/run-65769a29-4197-4d67-a58f-f0cf0f01fa9c/documents/BROWNFIELD_REVIEW.md

## Next Permissible Step

- next_allowed_action: Prepare the bounded PRD for the two approved homepage corrections.
- forbidden_until_then: Implementation, production changes and claims of live verification.

## Quality Outlook

- quality_outlook: Check actual range bytes in the Workers environment, verify timeline changes in the browser and compare installation labels with both commands.
