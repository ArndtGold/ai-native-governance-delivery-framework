# SD: Serve requested film segments and match the installer labels

Status: draft
Gate: SD
Gate approval: open
Based on: PRD
Date: 2026-12-16
Owner: AGDF website maintainer
Traceability contract: criteria-chain-v1
Design Decisions contract: sd-decisions-v1

## 1. Solution Overview

The [Brownfield Review](BROWNFIELD_REVIEW.md) reproduced the same failed two-byte request on Cloudflare and local Wrangler. Astro preview returned the correct segment of the same file. The browser already offers seeking. Give it the requested bytes through the existing Workers deployment. Correct one sentence in the static installation section. The [approved PRD](PRD.md) governs both changes.

## 2. Ownership And Source Of Truth

- The website maintainer owns `pages/wrangler.jsonc`, the server entry point and the site build. `pages/public/assets/agdf.mp4` remains the sole film source. The build copies it to the existing public path. There is no separate upload or stored segment index.
- `pages/src/pages/index.astro` owns the two motion-dependent presentations and the setup section. The browser owns playback time, frames and controls. `pages/src/data/site.ts` owns the introduction. The installer maintainers' [INSTALL.md](../../../../../INSTALL.md) defines the agent commands.
- The checked project source `.agdf/control/BRAND.md` at sha256:960aeb2f12e3e17fea2fb8309045c76fb7b4c6d037f6cd62d59ecbbcf204d6f9 matches the PRD. Decision clarity applies to playback. Permitted next action and Source visibility apply to the setup instructions and guide.

## 3. Architecture Decisions

- SDD-001: Add `pages/worker.mjs` as the existing site's server entry point, bind `ASSETS` to the same build and set `assets.run_worker_first` to the single exact path `["/assets/agdf.mp4"]`; rationale: [Cloudflare routing](https://developers.cloudflare.com/workers/static-assets/routing/worker-script/), [bindings](https://developers.cloudflare.com/workers/static-assets/binding/) and [range limitations](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/#range-requests), checked 2026-12-16 for the existing compatibility date 2026-07-03 and local Wrangler 4.114.0, establish that a static header alone cannot supply a partial body; consequence: all film requests use Workers capacity, while other existing assets keep static delivery.
- SDD-002: Stream a single requested byte interval from the same deployment's complete asset through a Cloudflare FixedLengthStream; rationale: [HTTP Semantics, RFC 9110 sections 13–15](https://www.rfc-editor.org/rfc/rfc9110.html#section-14) and [Workers FixedLengthStream](https://developers.cloudflare.com/workers/runtime-apis/streams/transformstream/#fixedlengthstream), checked 2026-12-16 for compatibility date 2026-07-03, support an exact response length without buffering one whole file per concurrent request; consequence: a late seek reads and discards the prefix internally, so the client transfer shrinks but the internal read may approach the full 6,933,136 bytes.
- SDD-003: Keep browser playback and the current layout, changing only the first installation sentence in the page data; rationale: the existing controls can play the original film and INSTALL.md already maps the commands in display order; consequence: the wording depends on that order and the built-page regression check must cover it.

## 4. Integration Points

Keep `name` set to `agdf`, `assets.directory` set to `./dist` and the compatibility date unchanged. The server module stays outside the public directory. Match the exact URL pathname, including requests with query strings. Cloudflare may invoke the handler on missing routes. Pass those and any other out-of-scope requests directly to `env.ASSETS.fetch(request)` so existing response semantics survive. No global worker-first rule or public self-fetch.

For the film, use the same-version asset binding. Remove Range and If-Range from the internal GET or HEAD, preserving other conditions. Only derive ranges from a successful full identity representation with a trustworthy size N from that response. Pass through redirects, errors and conditional responses such as 304. If the representation cannot safely be sliced, retain full delivery and flag the missing range proof in QA.

| Request | Delivery |
|---|---|
| Full GET or HEAD | Preserve the MP4 type, length, cache policy and validators. Advertise Accept-Ranges bytes on the range-capable representation. HEAD ignores Range and has no body. |
| Single bytes range on GET | Resolve inclusive start–end, open end or suffix against N. Compare large decimals without overflow. Clamp the end to N minus one and oversized suffixes to N. Return 206 with Content-Range `bytes start-end/N` and exactly end minus start plus one bytes. |
| Valid range beyond the file or zero suffix | Return 416 with Content-Range `bytes */N` and an empty body. Release the unused stream. |
| Unknown unit, malformed or reversed interval, or multiple ranges | Ignore Range and serve the ordinary full response. No multipart encoder. |
| If-Range | Only a matching strong validator permits partial delivery. Use exact strong ETag equality or an exact date backed by a strong Last-Modified validator. Otherwise return the complete representation. |

For a partial response retain the type, cache policy and representation validators. Remove obsolete body length and whole-body digest headers. Let the fixed-length stream supply the new length. Start copying concurrently with returning its readable end, respect backpressure, skip the prefix and stop upstream after the last requested byte. Propagate cancellation and abort incomplete transfers. Do not insert slices into a shared full-file cache.

Begin `installation.description` with “Use the first command for Codex and the second for Claude Code.” Retain the distinction between installation, loading and permission. Keep the existing command block and “See every installation path” link, including access to the Copilot instructions.

## 5. Constraints And Compatibility

Apply the same `.agdf/control/BRAND.md` version verified in section 2. The native timeline and displayed frame communicate one position. Keep the existing responsive aspect ratio, poster, English captions, muted inline playback, manual start for reduced motion and blocked autoplay fallback. Preserve the existing heading, lead text styling, monospace command block, design tokens and guide link hierarchy. No authored client script, second playback state, media conversion, installer change, new package, data migration or release mechanism.

## 6. Test And Evidence Strategy

- Before technical QA, compare the failing baseline with the candidate on the local Workers server. Use the actual source bytes as the oracle. Check bytes 0–1, an interior segment, open end, suffix, clamping, out-of-bounds, malformed and multiple ranges, conditional requests, HEAD, full GET after a partial request, and unrelated assets and missing paths. Check status, headers and body. Full SHA-256 must remain `0ffc803997a4a8e93197cf6c7570b171750ad97a17c9ccfbf84cbeefcba3a529`. Include interrupted reads and overlapping requests to expose stream and cache errors.
- Before technical QA, observe the native controls on desktop and a narrow layout through Wrangler. Use Chromium and WebKit where available. Record frames, seekable interval, elapsed time and paused state before and after selecting approximately 10 s then 4 s, while paused and playing. Check resume, replay, sound, captions, poster, normal and reduced motion, manual start and the links with unavailable media. Record unavailable browser or playback cases explicitly. Keep observations for the existing UX fidelity review under the PRD IDs.
- Extend `pages/scripts/landing-page-test.mjs` to detect the old introduction in the rendered setup section, check command order and guide target, then compare with INSTALL.md. Reuse its player and script checks. Include deterministic range tests in the existing pages test path. The pages stage in `scripts/verify-ci.mjs` runs check, test:landing and test:public-documents. Run these on the candidate and require applicable repository CI for the submitted revision before merge. No identified nightly covers real network playback.
- Record revision, build, server version, browser and results. After authorized publication, verify the public bytes, playback and setup text independently at [agdf.iself.eu](https://agdf.iself.eu/). Record the deployed version if confirmed. Leave live proof open until observed. Neither the preview nor a passing build identifies the production release.

## 7. Acceptance Traceability

| criterion_id | design_response | source_of_truth | design_decision_ids | compatibility_risk |
|---|---|---|---|---|
| AC-001 | Feed native seeking from the single-range response and observe decoded frames. | Website maintainer, pages/src/pages/index.astro and browser media state | SDD-001, SDD-002, SDD-003 | Browser differences require actual timeline interaction. No UI migration. |
| AC-002 | Restrict routing and stream the exact interval from the deployed MP4. | Website maintainer, pages/wrangler.jsonc and pages/public/assets/agdf.mp4 | SDD-001, SDD-002 | Quota, truncated transfers and wrong cache reuse require byte checks. Same URL and file. |
| AC-003 | Preserve full responses, manual and automatic sources, controls and adjacent links. | Website maintainer, pages/src/pages/index.astro | SDD-001, SDD-002, SDD-003 | Exercise fallback and narrow layouts with unchanged markup and media. |
| AC-004 | Tie the lead sentence to both rendered command lines and guide. | Installer maintainers, INSTALL.md and website maintainer, pages/src/data/site.ts | SDD-003 | Command order can drift. Check the rendered section. No installer migration. |

## 8. Risks And Open Questions

Cloudflare counts requests on the selected route. Exhausted free-tier quota can yield 429 for the film. Keep ordinary site assets independent. Reverting the worker entry and routing together restores the earlier full-file behavior, including the original seeking limitation. The publication trigger and deployed version are unconfirmed. The website operator owns confirmation when access is available. This design does not authorize publication.

## Design Decisions

| Decision | Timing | Status | Resolution | Owner |
|---|---|---|---|---|
| Where does seeking support belong? | before_sd | resolved | Use the existing Workers site, the exact MP4 path and the same deployed asset. | AGDF website maintainer |
| How are partial and unsupported requests handled? | before_sd | resolved | Stream one range with a known length, report unsatisfiable intervals and keep full delivery for unsupported forms. | AGDF website maintainer |
| Which visible elements change? | before_sd | resolved | Change the installation introduction only. Preserve the player, command block and guide. | AGDF website maintainer |

## 9. Next Step

Review this solution design and approve only with:

`Approval: SD`

## AGDF Approval Summary (de; source=en)

- Der vorhandene Player bleibt erhalten. Cloudflare soll dem Browser beim Spulen genau den angeforderten Teil des Films liefern. Das Video und seine Adresse bleiben gleich.
- Nur für die MP4 erhält die zusätzliche Verarbeitung Vorrang. Auch vollständige Videoabrufe zählen damit zum Cloudflare-Kontingent. Ist es ausgeschöpft, kann der Film vorübergehend ausfallen. Andere vorhandene Dateien bleiben statisch erreichbar.
- Der erste Satz zur Installation ordnet den ersten Befehl Codex und den zweiten Claude Code zu. Beide Befehle und der Link zu allen Installationswegen bleiben erhalten.
- Ich prüfe die gelieferten Bytes und vergleiche beim Sprung auf Sekunde 10 und zurück auf Sekunde 4 jeweils Bild, Zeit und Wiedergabestatus. Dazu kommen die schmale Ansicht, manueller Start, Ton, Untertitel und die Installationshinweise.
- Die Prüfung erfolgt zuerst lokal mit Cloudflare. Der Veröffentlichungsweg ist noch ungeklärt. Die öffentliche Seite wird nach einer gesonderten Veröffentlichung erneut geprüft.