# QA Report: Meet PIT on the AGDF homepage

Status: draft
Gate: QA
Gate approval: open
Based on: TP, implementation evidence, task-plan review
Date: 2026-12-18
Owner: AGDF

## 1. QA Decision

Decision: pass

The local homepage change satisfies the five approved criteria. The technical result is limited to this tested Pages revision. Human QA approval and user acceptance remain open.

## 2. TP Coverage

- delivered_result: The English homepage introduces PIT after How it works. Both menus lead to the radio exchange, on-demand 20-second films in English and German, matching captions and guidance for Codex and Claude Code. The original film remains in place. All three recordings support seeking.

T-001 through T-005 are fully done. All five UX Intent Fidelity rows in TP Review are fulfilled. All 13 scenarios have local results. No incomplete tasks, priority exceptions or open normalized findings. The implementation and tests retain the scope of the approved PRD, SD and TP.

## 3. Evidence

Local evidence directory: /Users/arndtgold/.codex/visualizations/2026/12/18/01a289e0-d92a-7340-814f-31562cda6424/output/Meet-PIT-Pages. The tested working tree is based on e5ef944e. Its Pages source, asset and build SHA-256 manifest is sha256.txt (sha256:89cedc360d8a3443f291d74dad82fe75194f7cdf341f9b174d5650dedd9f68c3). Rechecked those hashes. The local execution environment used Node 22.22.3, Chrome 159.0.8154.108, Playwright and Wrangler 4.114.0 on macOS.

- AC-01. The page has eight ordered sections. Both menus navigate to the correct heading. Keyboard and emulated touch exercises confirmed dismissal and focus. After the grid correction at 360 px, all eight widths from 360 to 1440 matched the viewport. See render-1024.png, render-1440.png and pit-360.png.
- AC-02 and AC-03. fallback.png confirms that visitors can read the test example, identify the human decision, see both instructions and reach setup when the player is unavailable. The text agrees with INSTALL.md and the Codex Cockpit source. The direct links resolved locally.
- AC-04. The audio and video stream hashes match the respective masters, the posters and VTTs are identical to the supplied sidecars and both decodes completed at 480 frames. The language switch returned to zero, cleared old cues and ignored late failure events. Same-language selection retained position. See captions-en-1.png and captions-de-14.5.png. Initial navigation fetched neither PIT recording.
- AC-05. CD+Tests records native keyboard and touch control positions, end and replay for each film, reduced motion and mutual exclusion. error.png shows actionable retry. The third film request succeeded after two failures. Caption-only retry preserved position at 7.6 seconds. Each local Worker route returned byte-identical slices at three offsets and the expected conditional and out-of-bounds responses.
- final-check.log, landing.log and public-documents.log record successful Astro, landing, range and public document checks. Negative probes cover unintended scripts, wrong media, broken links, section changes and incorrect routing. Git whitespace and module syntax checks passed.
- Brownfield Analysis established the existing owners. Code Review and Clean Implementation Review found no outstanding defect or duplicate serving path. The TP Review ties all criteria to concrete visible evidence. These same-session reviews and local exercise support the technical decision.

### Documentation and Context Graph

- impact_codes: Pages content, host guidance, local media delivery
- context_graph_impact: link_only
- context_graph_refs: .agdf/control/CONTEXT_GRAPH.md#CG-BRAND-GUIDED-UX
- context_graph_reconciliation: resolved
- context_graph_required_action: link
- context_graph_gate_effect: none
- context_graph_evidence: [Brand-guided UX](../../../CONTEXT_GRAPH.md#cg-brand-guided-ux) is linked in the analysis and TP Review. The approved brand hash still matches. Human authority, selected language and recovery are visible. The page reuses existing host guidance. No source owner changed.
- memory_target: scope_artifact
- memory_reason: These observations concern the tested homepage revision.
- memory_refs: CD+Tests, TP Review and this QA report

## 4. Missing Evidence

- qualification_limits: Local Chrome and emulated touch only. No physical phone, other browser, native host interaction, remote CI, production deployment or independent human acceptance was verified. No missing evidence for the approved local scenarios.

## 5. Risks

- delivery_risks: No unresolved local blocker. Native controls may vary across browsers. Each web film is about 18 MB. Playback is on demand. The measured page count of 1868 words is above the 1800 editorial target and below the 2200 limit. CI remains to be checked before a future merge.

## 6. Required Next Step

Present this technical QA result for deliberate human QA approval. The page remains local.

## 7. Gate Approval

Approve this QA decision only with `Approval: QA`.

## AGDF Approval Summary (de; source=en)

- Ergebnis: „Meet PIT“ ist lokal auf der AGDF-Startseite eingebaut. Beide Menüs führen direkt hinter „How it works“. Der Funkdialog erklärt, wer die Freigabe erteilt. Darunter stehen die Anleitungen für Codex und Claude Code.
- Vorschau: [Desktop](/Users/arndtgold/.codex/visualizations/2026/12/18/01a289e0-d92a-7340-814f-31562cda6424/output/Meet-PIT-Pages/render-1440.png) · [Mobil](/Users/arndtgold/.codex/visualizations/2026/12/18/01a289e0-d92a-7340-814f-31562cda6424/output/Meet-PIT-Pages/pit-360.png)
- Video: „Speed meets control.“ bleibt im Einstieg. Der 20-Sekunden-Film zu PIT startet auf Wunsch auf Englisch oder Deutsch mit passenden Untertiteln. Bild und Ton entsprechen den Originalen. Es fielen keine zusätzlichen Dienstkosten an.
- Prüfung: Alle fünf Aufgaben und 13 lokalen Testszenarien sind bestanden. Geprüft wurden unter anderem acht Bildschirmbreiten, Tastatur, Sprachwechsel, Spulen und Ladefehler. Bei einem Untertitelfehler blieb die Filmposition erhalten.
- Grenzen: Getestet wurde lokal in Chrome mit simulierter Touchbedienung. Echte Mobilgeräte, weitere Browser, die Host-Integrationen und die externe CI wurden nicht geprüft. Die Seite wurde nicht veröffentlicht.
- Risiken: Kein offener Fehler im geprüften Umfang. Die Webfassungen sind je rund 18 MB groß. Die Seite liegt mit 1.868 Wörtern über dem redaktionellen Ziel von 1.800 und unter der Obergrenze von 2.200.
- Nächster Schritt: Die technische Qualität freigeben. Die persönliche Abnahme folgt separat.
