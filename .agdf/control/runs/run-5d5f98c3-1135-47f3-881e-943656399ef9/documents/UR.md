# UR: Introduce PIT on the AGDF homepage with bilingual video and host setup guidance

Status: draft
Gate: UR
Gate approval: open
Requirements clarification: complete
Preview requirement: none
Date: 2026-12-18
Owner: AGDF

## 1. Problem

The AGDF homepage introduces human control through the film “Speed meets control.” Visitors cannot discover PIT, see how it helps during an AGDF run, or find out how to open it. The separate PIT films are available locally but absent from Pages.

## 2. Goal

Visitors can meet PIT as their AI race engineer, understand its role in a real project and find the correct way to use it in their host. The short message is “PIT informs. You decide.”

## Affected Users

Engineering teams evaluating AGDF and people who use Codex or Claude Code. The film should also work for visitors on mobile, keyboard users and people who rely on captions.

## 3. Scope

- Add “Meet PIT” to desktop and mobile navigation. Place the feature directly after “How it works” and before “Practical outcomes”. Keep the existing opening film and its role in the introduction.
- Use the agreed English introduction “Meet PIT. Your AI Race Engineer.” Explain how PIT shows the current run, what is happening, blockers, the next step and when the user needs to decide. Show why passing tests alone do not grant approval.
- Explain the actual ways to open PIT in the AGDF Cockpit in Codex and enable the optional Claude Code panel using /agdf-companion. Distinguish the host integrations and their prerequisites. The page provides instructions only.
- Present the existing separate 20-second film in English and German with matching posters and captions. Respect the Formula 1 theme and typography of the existing site. Use the supplied media without a paid video service.

## 4. Non-Goals

No replacement of the opening film, new media production, full translation of the website, modification to the plugins, approval logic, installation on a visitor's device or public deployment.

## 5. Acceptance Signals

- The “Meet PIT” link reaches the feature in both navigation layouts. Visitors can identify what PIT reports, who gives approval and how to get started in their own host, even without watching the film.
- Visitors can deliberately start, pause and seek either language version and select the matching captions. The controls work on desktop and mobile, including keyboard navigation. The second film does not start automatically or compete with the first. The opening film retains its controls, captions and reduced-motion behavior.
- The built site serves all film resources locally. Check playback and seeking for the original and both new versions. Keep local verification distinct from production deployment and real-host validation.

## 6. Existing Source Of Truth

The confirmed homepage proposal and the two completed Meet-PIT films are the editorial inputs. The local media folder is /Users/arndtgold/.codex/visualizations/2026/12/18/01a289e0-d92a-7340-814f-31562cda6424/output/Meet-PIT. It contains the DE and EN MP4 and JPG pairs plus Meet-PIT.de.vtt and Meet-PIT.en.vtt. The site must work independently of that local path.

The homepage lives in pages/src/pages/index.astro and pages/src/data/site.ts. INSTALL.md, the Codex Cockpit and the Claude adapter own the host behavior. The maintained design reference is .agdf/control/BRAND.md as listed in SOT_REGISTRY.md. Its decision clarity and calm hierarchy apply here.

## 7. Risks And Unknowns

The landing page tests currently require seven sections in a fixed order. The build, Worker and routing settings handle byte ranges for the original MP4 by path. Review these dependencies, the navigation width and video loading cost. Keep the existing English page language. English first with German selectable is the working assumption. Check wording against supported host behavior and avoid claims of availability in every installation.

## 8. Next Step

After Approval: UR, review the existing Pages implementation, test contracts, host guidance and video delivery before choosing the delivery path.

## AGDF Approval Summary (de; source=en)

- Ziel: Besucher lernen PIT als KI-Renningenieur kennen und erfahren, wie sie ihn in Codex und Claude Code nutzen. „PIT informs. You decide.“
- Anlass und Nutzer: Auf der AGDF-Startseite fehlt PIT bisher. Wer AGDF prüft oder bereits nutzt, soll die Funktion auch ohne Video verstehen.
- Umfang: „Meet PIT“ im Desktop- und Mobilmenü führt direkt hinter „How it works“. Der Abschnitt erklärt den aktuellen Run, Blockaden, nächste Schritte und die Freigabe durch den Menschen. Er zeigt den Zugang über das Codex-Cockpit und den Claude-Code-Befehl /agdf-companion.
- Video: Den vorhandenen 20-Sekunden-Film mit Vorschaubildern und Untertiteln einbinden. Auf der englischen Seite ist Englisch vorausgewählt, Deutsch ist wählbar. Der Film startet auf Wunsch. „Speed meets control.“ bleibt im Einstieg.
- Abgrenzung: Keine neue Filmproduktion, kostenpflichtigen Dienste, komplette Seitenübersetzung, Plugin-Änderung oder Veröffentlichung.
- Prüfung: Navigation und Bedienung auf Desktop, Mobilgeräten und per Tastatur prüfen. Beide Sprachfassungen und der erste Film müssen sich abspielen und spulen lassen.
- Quellen und Risiken: Die Startseite und ihre Tests setzen bisher sieben Abschnitte voraus. Die Videoauslieferung kennt nur die erste MP4-Datei. Die Anleitung muss zum jeweiligen Host passen.
- Nächster Schritt: Nach der Freigabe den bestehenden Aufbau, die Videoauslieferung und die Tests prüfen und den Umsetzungsweg festlegen.
