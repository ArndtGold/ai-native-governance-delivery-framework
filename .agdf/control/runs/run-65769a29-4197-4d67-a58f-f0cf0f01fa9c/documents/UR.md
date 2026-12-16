# UR: Restore video seeking and align the AGDF installation instructions

Status: draft
Gate: UR
Gate approval: open
Requirements clarification: complete
Preview requirement: none
Date: 2026-12-16
Owner: AGDF website

## 1. Problem

On https://agdf.iself.eu/ the film plays, but selecting a different point on its timeline leaves playback at the old position. The live player reported a seekable range of zero even after buffering all 12.25 seconds. The installation text names Codex and GitHub Copilot while the commands install Codex and Claude Code.

## 2. Goal

Visitors can jump forward and backward in the film and choose an installation command that matches the agent named beside it.

## Affected Users

People watching the AGDF introduction on desktop or mobile and people installing AGDF from the homepage.

## 3. Scope

Correct delivery of the existing /assets/agdf.mp4 at its current address so a player can request individual byte ranges. Preserve full playback, native controls, muted start, manual start with reduced motion, captions, poster and responsive layout. Keep other assets on their existing delivery path.

Name Codex and Claude Code in the installation introduction, matching the two existing examples. Retain the link to all installation paths, including GitHub Copilot. Check how the public site is updated and distinguish a tested build from a verified live result.

## 4. Non-Goals

No video recut, redesign, installer changes, site-wide routing change or change to the publication policy. Review and release decisions remain separate.

## 5. Acceptance Signals

- The public video route returns exactly the requested bytes for supported ranges, including the first two bytes and an interior segment. It reports an unsatisfiable range correctly and still serves the unchanged full clip.
- In the browser, jumping ahead and back changes the displayed frame and time. Resuming continues at the selected point. Check both desktop and narrow layouts, including manual playback.
- The two named agents match their respective commands and INSTALL.md. Existing installation, GitHub and alternative installation links remain usable.
- Regression checks exercise the delivery path and the installation copy. Verify the public URL after publication. If the deployment path cannot be confirmed, identify the outstanding live check explicitly.

## 6. Existing Source Of Truth

The website uses pages/wrangler.jsonc, pages/src/pages/index.astro, pages/public/assets/agdf.mp4 and pages/src/data/site.ts. INSTALL.md owns the command mapping. Existing homepage assertions live in pages/scripts/landing-page-test.mjs. The verified clip is the 12.25-second version in PR #91.

## 7. Risks And Unknowns

For bytes 0–1, the public server returned HTTP 200 and 6,933,136 bytes. The local Astro preview returned HTTP 206 and two bytes. Cloudflare documents this limitation for static assets at https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/#range-requests. Check the actual delivery configuration, caching, request limits and any additional usage for the video route. The video was already public while PR #91 was open, so the active production source must be verified separately.

## 8. Next Step

Review this scope before implementing the corrections.

## AGDF Approval Summary (de; source=en)

- Ziel: Besucher können im Video vor- und zurückspulen und den passenden Installationsbefehl auswählen.
- Problem: Die Zeitleiste bewegt sich, das Bild bleibt stehen. Der Text nennt GitHub Copilot, der zweite Befehl installiert Claude Code.
- Umfang: Nur die MP4 soll in angeforderten Teilen abrufbar sein. Im Text stehen künftig Codex und Claude Code. Film, Bedienung und Link zu allen Installationswegen bleiben erhalten.
- Prüfung: Bild und Abspielzeit müssen beim Springen mitgehen. Ich teste die Videoauslieferung, die mobile Ansicht und beide Befehlszuordnungen anhand von INSTALL.md.
- Grundlage und Risiko: Die öffentliche Seite sendet für zwei angeforderte Bytes die gesamte Datei. Ich prüfe den Veröffentlichungsweg und mögliche zusätzliche Cloudflare-Anfragen. Eine erfolgreiche Live-Prüfung wird separat belegt.
- Abgrenzung: Kein neuer Schnitt, keine Änderung der Installer oder der Veröffentlichungsregeln.
- Nächster Schritt: Die beiden Korrekturen zur Umsetzung freigeben.
