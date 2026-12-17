# OR: Film seeking and installation guidance on the AGDF homepage

Gate: OR
Type: Orchestration Report
Report mode: OR-full
Status: done

## Run

- run_id: run-65769a29-4197-4d67-a58f-f0cf0f01fa9c
- related_ur: .agdf/control/runs/run-65769a29-4197-4d67-a58f-f0cf0f01fa9c/documents/UR.md
- related_prd: .agdf/control/runs/run-65769a29-4197-4d67-a58f-f0cf0f01fa9c/documents/PRD.md
- related_sd: .agdf/control/runs/run-65769a29-4197-4d67-a58f-f0cf0f01fa9c/documents/SD.md
- related_tp: .agdf/control/runs/run-65769a29-4197-4d67-a58f-f0cf0f01fa9c/documents/TP.md
- related_qa_report: .agdf/control/runs/run-65769a29-4197-4d67-a58f-f0cf0f01fa9c/documents/QA_REPORT.md
- mode_slice_decision: structured_slice
- current_gate: OR
- decision: pass

The user accepted the tested local website changes on 2026-12-16. The recorded UAT decision covers the same ten evidence sources presented for the local candidate. The original film and URL remain unchanged.

## Gate State

| Gate or step | Status | Evidence |
|---|---|---|
| UR | approved | .agdf/control/runs/run-65769a29-4197-4d67-a58f-f0cf0f01fa9c/documents/UR.md |
| Brownfield Review | done | .agdf/control/runs/run-65769a29-4197-4d67-a58f-f0cf0f01fa9c/documents/BROWNFIELD_REVIEW.md |
| Mode/Slice Decision | done | [Structured slice assessment](BROWNFIELD_REVIEW.md) |
| PRD | approved | .agdf/control/runs/run-65769a29-4197-4d67-a58f-f0cf0f01fa9c/documents/PRD.md |
| SD | approved | .agdf/control/runs/run-65769a29-4197-4d67-a58f-f0cf0f01fa9c/documents/SD.md |
| TP | approved | .agdf/control/runs/run-65769a29-4197-4d67-a58f-f0cf0f01fa9c/documents/TP.md |
| Brownfield Analysis | done | .agdf/control/runs/run-65769a29-4197-4d67-a58f-f0cf0f01fa9c/documents/BROWNFIELD_ANALYSIS.md |
| CD+Tests | done | .agdf/control/runs/run-65769a29-4197-4d67-a58f-f0cf0f01fa9c/documents/CD_TESTS.md |
| CR | done | .agdf/control/runs/run-65769a29-4197-4d67-a58f-f0cf0f01fa9c/documents/CODE_REVIEW.md |
| TP Review | pass | [Plan coverage and visible evidence](TP_REVIEW.md) |
| Clean Implementation Review | pass | [Solution integrity](CLEAN_IMPLEMENTATION_REVIEW.md) |
| QA | approved | .agdf/control/runs/run-65769a29-4197-4d67-a58f-f0cf0f01fa9c/documents/QA_REPORT.md |
| UAT | approved | Approval: UAT · 2026-12-16 · presentation 739c3446-4206-497d-a587-d9961573bd65 sha256:4c53241e0f71cc49728efe0a9a86636a13579bab7f6d14183142fa2c2be21f5b |

## Run Status Card

| Run status | Value |
|---|---|
| Status | Local corrections accepted, publication outstanding |
| Current gate | OR |
| Allowed now | Record this report on the accepted evidence |
| Blocked by | No local delivery blocker |
| Missing approval | None for the accepted local scope |
| Next step | Await an explicit version-control handoff request |
| Quality outlook | Local tests and reviews passed. Repeat SCN-014 through SCN-017 on the published candidate. |

## Delivered

| Item | Evidence |
|---|---|
| Seeking from the original homepage player | The existing site now routes /assets/agdf.mp4 through pages/worker.mjs. pages/astro.config.mjs reads the built file size and pages/wrangler.jsonc limits worker-first processing to the film. |
| Correct setup introduction | pages/src/data/site.ts identifies Codex first and Claude Code second. Both displayed commands and the INSTALL.md guide remain intact. |
| Regression coverage | pages/scripts/landing-page-test.mjs rejects an incorrect label or reversed commands. pages/scripts/video-range-test.mjs checks routing, range boundaries, validators and stream integrity through the existing pages/package.json test path. |
| Accepted local tasks | T-001 through T-004 are fully done. All 13 applicable local scenarios passed. The seven website files and the rendered page match the reviewed local candidate. |

## Not Delivered / Intentionally Deferred

| Item | Reason | Next owner or gate |
|---|---|---|
| T-005, public verification | The approved TP requires separate publication before checking the live candidate. | Website maintainer after publication |
| Commit, push, pull request, merge or deployment for this repair | No such action was part of this UAT decision. The changes remain local. | Maintainer direction for a separate handoff |
| Film editing, player redesign and installer changes | Outside the approved scope. The native controls and installation guide remain authoritative. | No action required |

## Evidence

| Evidence | Source | Covers | Strength |
|---|---|---|---|
| Original two-byte request returned 6,933,136 bytes. The local candidate returned exactly two with 206. Interior, suffix, open-ended, overlapping, invalid, conditional, cancelled and full responses were checked. | [Wrangler 4.114.0 and Node 22.22.3 observations](CD_TESTS.md) | AC-002 and full-file integrity | direct |
| Chrome and WebKit at 1440 and 390 CSS pixels reached the end card near 10 seconds and the RELEASE scene near 4 seconds. Paused frames held, playback resumed and running seeks continued. | [Paired playback samples](CD_TESTS.md) and [visible evidence review](TP_REVIEW.md) | AC-001 | direct |
| Muted and manual start, autoplay restriction, reduced motion, captions, sound toggle, replay and links during a media failure were exercised. The native WebKit autoplay-only check isolated the behavior after an overly restrictive test also suppressed controls. | [Browser checks](CD_TESTS.md) | AC-003 | direct |
| Rendered setup, command order and guide target matched INSTALL.md. The new assertion rejected the original text. | [Setup checks and page test results](CD_TESTS.md) | AC-004 | direct |
| The existing build, media source and browser remain the owners. No extra storage or client logic was added. The original clip SHA-256 is 0ffc803997a4a8e93197cf6c7570b171750ad97a17c9ccfbf84cbeefcba3a529. | [Code review](CODE_REVIEW.md), [structural review](CLEAN_IMPLEMENTATION_REVIEW.md) and [QA](QA_REPORT.md) | Brownfield fit, integrity and local scope | direct |

## Missing Evidence

| Missing evidence | Impact | Required next step |
|---|---|---|
| GitHub checks for the repaired revision | warn | Check the submitted revision before merge when a handoff is requested. |
| Published build identity and actual behavior on agdf.iself.eu | warn | After publication compare public bytes, playback, controls and setup with the tested build. Attribute the revision only with evidence. |
| Physical phone and acoustic fidelity | warn | Limit current claims to tested desktop engines, narrow layouts and sound-control state. |

## Risks And Open Items

| Risk or open item | Impact | Owner or mitigation |
|---|---|---|
| The film uses Workers capacity, including complete video requests. Exhaustion can interrupt playback. | warn | Website maintainer monitors usage. Existing static assets retain their normal delivery path. |
| A deliberately interrupted long subrange logged a lost connection locally. | warn | The next request succeeded and the final normal seek runs were clean. Investigate recurring errors on uninterrupted requests. |
| The binding can omit Content-Length. | warn | The build supplies a derived size for the same file only. Remove that rule when GET and HEAD reliably expose the native length and the real byte checks pass without it. |
| Unsupported ranges or an unverifiable If-Range validator | warn | Keep ordinary full delivery for these requests. A valid range with trustworthy size and matching conditions takes the partial path. |

## Context Graph Impact

- context_graph_impact: none
- context_graph_refs: none
- context_graph_reconciliation: not_applicable
- context_graph_required_action: none
- context_graph_gate_effect: none
- context_graph_evidence: BROWNFIELD_ANALYSIS.md and CLEAN_IMPLEMENTATION_REVIEW.md confirm unchanged product ownership. The page now agrees with INSTALL.md. No framework or guide change is required.

## Knowledge Persistence Decision

- memory_target: scope_artifact
- memory_reason: The baseline, browser results and release qualification limits belong to this website correction.
- memory_refs: CD_TESTS.md, TP_REVIEW.md, QA_REPORT.md and OR.md

## AGDF Approval Summary (de; source=en)

- Ergebnis: Die lokale Website unterstützt das Vor- und Zurückspulen. Der erste Installationsbefehl gehört zu Codex, der zweite zu Claude Code. Der Film blieb unverändert.
- Abnahme: Alle 13 lokalen Prüffälle sind bestanden. Die technische QA und die Nutzerabnahme sind freigegeben.
- Grenzen: Getestet wurden breite und schmale Browserfenster. Ein echtes Smartphone und die Klangqualität wurden nicht geprüft. Die Änderungen sind lokal. GitHub-Prüfung, Veröffentlichung und die vier anschließenden Prüfungen auf agdf.iself.eu stehen aus.
- Risiken: Videoabrufe zählen zum Cloudflare-Kontingent. Eine absichtlich unterbrochene Teilanfrage erzeugte lokal einen Protokolleintrag. Der nächste Abruf und normales Spulen funktionierten.

## Next Permissible Step

- next_allowed_action: Await an explicit request for the separate version-control handoff.
- required_approval: none
- forbidden_until_then: No automatic commit, push, pull request, merge, deployment or claim of verified public delivery.

## Approval

This report records the local UAT decision. It grants no additional authority.