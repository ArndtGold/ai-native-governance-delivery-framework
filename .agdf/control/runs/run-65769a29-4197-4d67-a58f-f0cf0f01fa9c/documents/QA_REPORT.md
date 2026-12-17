# QA Report: Homepage seeking and installation guidance

Status: draft
Gate: QA
Gate approval: open
Based on: TP, implementation evidence, task-plan review
Date: 2026-12-16
Owner: Codex

## 1. QA Decision

Decision: pass

The local website candidate satisfies the approved pre-publication scope. All applicable review dimensions have current evidence. No normalized finding, source drift or unfulfilled local UX row remains.

## 2. TP Coverage

- delivered_result: The existing film now seeks forward and backward on the local Workers server. Paused and playing states follow the selected scene. The installation text identifies Codex first and Claude Code second, matching both unchanged commands and the complete guide.

TP_REVIEW.md verifies T-001 through T-004 and all 13 scenarios required before technical QA. T-005 is not done. The approved TP places SCN-014 through SCN-017 after separately authorized publication. They remain necessary for any public success claim. There is no incomplete priority-critical local task.

## 3. Evidence

- CD_TESTS.md identifies the working candidate on d3f105e9c472268c25aaaf80b6bb87665d9db956 and the tested build and Worker digests. Both original defects were detected before the fixes. Astro checks, test:landing, test:public-documents and diff checks passed.
- AC-001 and AC-003. The native timeline in Chrome and WebKit at 1440 and 390 CSS pixels reached the end card at about ten seconds and the RELEASE scene at about four. Paused playback held and running playback continued. The seekable interval reached 12.25 seconds. Poster, muted inline start, reduced motion, manually restricted autoplay, captions, sound controls, replay and links during a media failure were exercised. An overly restrictive WebKit test also suppressed controls, so the autoplay-only condition was isolated and passed with native WKWebView at both widths.
- AC-002. Local Wrangler 4.114.0 returned exactly two requested bytes and an exact 1,024-byte interior interval with 206. Boundary, unsatisfiable, overlapping, interrupted, conditional and HEAD cases were checked. Full GET preserved the source digest. Other assets and missing paths retained their behavior.
- AC-004. Visible setup labels and command order agreed with INSTALL.md. Both the old label and swapped commands were rejected in regression tests. The guide still includes Copilot.
- BROWNFIELD_ANALYSIS.md, CLEAN_IMPLEMENTATION_REVIEW.md and CODE_REVIEW.md confirm that one asset and one browser playback owner remain. The build obtains size from that same clip to compensate for the missing internal length. TP_REVIEW.md records fulfilled visible evidence for AC-001, AC-003 and AC-004. Existing guide and project brand source remain authoritative. No required documentation or Context Graph change was identified.

## 4. Missing Evidence

- qualification_limits: Local desktop browsers and a narrow viewport were tested. A physical phone, acoustic fidelity, submitted-revision CI and the published candidate have not been verified. Deployment attribution remains open.

Human acceptance and publication are separate decisions. The tested changes are local and uncommitted. No production action was taken.

## 5. Risks

- delivery_risks: Film requests consume Cloudflare Worker capacity. Quota exhaustion can interrupt the film. Forced disconnection during a partial read can produce a local network error log. The next request succeeded and normal seeking produced no such log on the final candidate.

Verify the actual published responses and playback separately. Local tests establish no production quota, deployed identity or cache state.

## 6. Required Next Step

Present this QA report for explicit human approval of the tested local candidate.

## 7. Gate Approval

Approve this QA decision only with:

`Approval: QA`

## AGDF Approval Summary (de; source=en)

- Ergebnis: Beide Fehler sind lokal behoben. Chrome und WebKit zeigen beim Spulen auf Sekunde 10 das Schlussbild und bei Sekunde 4 den Freigabeknopf. Der Server liefert für zwei angeforderte Bytes genau zwei Bytes. Die Installationshinweise nennen Codex und Claude Code in der richtigen Reihenfolge.
- Prüfung: Alle 13 lokalen Prüffälle sind bestanden. Auch Pause, Wiedergabe, manueller Start, Untertitel, Tonumschaltung und die Links bei Videoausfall wurden geprüft. Der Film ist unverändert.
- Grenzen: Geprüft wurden breite und schmale Browserfenster, kein echtes Smartphone. Der Stand ist lokal, noch nicht eingecheckt oder veröffentlicht. Die GitHub-Prüfung und vier Prüfungen auf agdf.iself.eu stehen aus.
- Risiken: Videoabrufe zählen zum Cloudflare-Kontingent. Ein erzwungener Abbruch eines Teilabrufs führte lokal zu einer Fehlermeldung im Serverprotokoll. Die nächste Anfrage gelang. Beim normalen Spulen trat die Meldung im abschließenden Test nicht auf.
- Die QA-Freigabe betrifft den lokalen Stand. Sie löst keine Veröffentlichung aus.