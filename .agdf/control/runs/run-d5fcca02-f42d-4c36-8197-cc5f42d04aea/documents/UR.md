# UR: Show the revised AGDF video on the homepage

Status: draft
Gate: UR
Gate approval: open
Requirements clarification: complete
Preview requirement: none
Date: 2026-12-16
Owner: AGDF website

## 1. Problem

The homepage describes the Formula 1 analogy beside a static logo. The existing video asset is the earlier cut and the homepage does not show the decision that allows the car to leave the garage.

## 2. Goal

Visitors can see how human approval controls the start of the car, even with sound off. Use the revised “Speed meets control.” cut selected in this chat.

## Affected Users

Visitors to the AGDF homepage on desktop and mobile devices.

## 3. Scope

Replace the existing public MP4 with the selected 12.25-second Full HD file. Show it in the hero in place of the large logo, to the right of “Agent speed needs a control system.” on wide screens and below the copy on narrow screens. Start playback inline and muted where permitted. Visitors can turn sound on and off, pause and replay. Keep the header logo, hero message and links accessible.

## 4. Non-Goals

Further video editing, a broader site redesign and production deployment are outside this change.

## 5. Acceptance Signals

The website serves the selected file at the existing asset path. The whole 16:9 frame and controls fit on desktop and mobile. Sound starts only by user choice. Visitors can start playback manually when autoplay is unavailable and continue to use both hero links.

## 6. Existing Source Of Truth

The selected AGDF-Speed-meets-control-v2.mp4 has SHA-256 0ffc803997a4a8e93197cf6c7570b171750ad97a17c9ccfbf84cbeefcba3a529. Its destination is pages/public/assets/agdf.mp4. The homepage lives in pages/src/pages/index.astro, with copy in pages/src/data/site.ts and checks in pages/scripts/landing-page-test.mjs.

## 7. Risks And Unknowns

Verify browser playback restrictions, reduced-motion behavior, loading and the current script-free page constraints in the existing layout.

## 8. Next Step

Review this scope for approval before implementation.

## AGDF Approval Summary (de; source=en)

- Ziel: Besucher sehen, wie der Mensch die Freigabe erteilt, bevor der Rennwagen startet.
- Umfang: Die neue 12,25 Sekunden lange Full-HD-Fassung ersetzt die bisherige MP4. Sie erscheint auf der Startseite anstelle des großen Logos, rechts neben der Überschrift und auf schmalen Bildschirmen unter dem Text.
- Bedienung: Das Video startet nach Möglichkeit automatisch und stumm. Besucher können den Ton einschalten, pausieren und erneut abspielen. Bei gesperrtem Autostart können sie es selbst starten.
- Prüfung: Bild und Bedienelemente passen auf Desktop und Smartphone. Die Links zur Installation und zu GitHub bleiben erreichbar. Ladeverhalten und reduzierte Bewegung werden geprüft.
- Grundlage: Die im Chat ausgewählte zweite Fassung und die bestehende Startseite. Videoschnitt und Veröffentlichung sind separate Aufgaben.
- Nächster Schritt: Die Anforderungen für die Startseite freigeben.
