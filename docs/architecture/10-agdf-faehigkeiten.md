# AGDF-Fähigkeiten und ihre Zusammenhänge

**Deutsch** · [English](10-agdf-capabilities.md)

**Welche fachliche Zusage könnte eine Codeänderung verletzen und woran würden wir das merken?**

AGDF verknüpft Anforderungen, Entscheidungen, geplante Prüfungen und die dazu erfassten
Nachweise. Für ausgewählte Teile des Frameworks ermitteln eigene Prüfskripte zusätzlich,
welche Dateien voneinander abhängen. Die Verbindung von einer einzelnen Funktion zurück zum
betroffenen Akzeptanzkriterium stellen Entwickler und Reviewer heute selbst her.

**Stand 20. Dezember 2026.** Das Kapitel beschreibt den lokalen Quellstand einschließlich
laufender Änderungen. Die verlinkten Tests zeigen, welche Fälle der Quellcode prüft.
Für Aussagen über eine installierte Version oder einen konkreten Host gelten die
[Grenzen der Nachweise](lesestand-und-nachweise.md).

## Ein Klick und seine Folgen

**Wer in PIT auf „Run fortsetzen“ klickt, erteilt damit keine Freigabe.** Steht eine
Entscheidung an, bietet der Codex-Companion „Entscheidung im Chat anzeigen“ an.
Der Nutzer kann die Vorlage öffnen und anschließend selbst entscheiden. Wie lässt sich
diese Zusage prüfen, wenn sich der Code hinter der Schaltfläche ändert?

![Die Regel zur Fortsetzung führt links zum geplanten Testszenario und rechts zum MCP-Test im Repository. Die gestrichelte Linie verbindet Szenario und Test. Diese Zuordnung erfolgt heute von Hand.](diagrams/11-agdf-faehigkeiten.svg)

[SVG groß ansehen](diagrams/11-agdf-faehigkeiten.svg) ·
[Bearbeitbare DOT-Quelle](diagrams/11-agdf-faehigkeiten.dot)

Links steht, was der Test laut Plan zeigen soll. Rechts steht, was der MCP-Test tatsächlich
vergleicht. **Die gestrichelte Verbindung stellen heute Entwickler und Reviewer her.**
Sie beurteilen, ob der Dateivergleich das Kriterium abdeckt und welche zusätzliche
Beobachtung im Host nötig ist. Die automatische Zuordnung bleibt ein [Zielbild](#zielbild-für-die-verbindung-zum-code).

| Frage zur Änderung | Wo die Antwort liegt |
|---|---|
| Was darf der Klick auslösen? | [Governance](#1-governance) · Übergabe an den Host und menschliche Freigabe |
| Wo ist die Regel festgehalten? | [Projektwissen](#2-projektwissen) · Entscheidung und maßgebliche Quelle |
| Welches Verhalten soll der Test prüfen? | [Rückverfolgbarkeit](#3-rückverfolgbarkeit) · Kriterium, Entwurf, Aufgabe und Szenario |
| Welche Entscheidungen gelten nach einer Revision weiter? | [Änderungsfolgen](#4-änderungsfolgen) · betroffene Freigaben und Prüfungen |
| Welche Teile des Codes sollte ich untersuchen? | [Codeanalyse](#5-codeanalyse) · technische Abhängigkeiten |
| Was belegt ein vorhandener Testbericht noch? | [Nachweisgültigkeit](#6-nachweisgültigkeit) · Bezug des Berichts zum geprüften Stand |

## 1. Governance

Der [Gate-Check](../../packages/core/lib/control-evaluation/gate-check.js) bestimmt aus
dem Zustand eines Runs den nächsten zulässigen Schritt. Eine menschliche Freigabe bezieht
sich auf eine konkrete vorgelegte Fassung. Der [Vertrag der Fortsetzungsaktion](../../packages/core/lib/control-inspect/cockpit-contract.js#L59)
erlaubt dem Companion, eine Übergabe vorzubereiten und auszulösen. Die Entscheidung bleibt
beim Menschen.

- Die [Schaltfläche](../../packages/control-ui/src/mcp/CompanionContinuationAction.tsx#L90)
  unterscheidet „Run fortsetzen“ und „Entscheidung im Chat anzeigen“. Der
  [UI-Test](../../packages/control-ui/test/companion-continuation.test.tsx#L218) prüft,
  dass die Anfrage zur Anzeige der Entscheidung keine Freigabeformel enthält.
- Der [MCP-Test](../../packages/mcp-server/test/companion-continuation.test.js#L105)
  erwartet beim Öffnen die Phase `presentation_required`. Er vergleicht die Dateien des
  Testprojekts vor und nach der Übergabe. Sie müssen unverändert bleiben.

Ob der Host die Anfrage tatsächlich übernimmt und dem Menschen die richtige Fassung zeigt,
lässt sich erst in einer konkreten Sitzung beobachten.
Die [Systemgrenzen](01-systemarchitektur.md#5-regel-prüfung-und-durchsetzung) erklären,
welche Aktionen AGDF überhaupt kontrollieren kann.

## 2. Projektwissen

Der [Brownfield Review](../../plugins/agdf/control/templates/artefacts/BROWNFIELD_REVIEW.md)
erfasst vor der Pfadauswahl vorhandene Zuständigkeiten, betroffene Laufzeitwege, Risiken
und fehlende Belege. Im [strukturierten Ablauf](../handbook/de/03-typische-arbeitsablaeufe.md#brownfield-review-und-pfadauswahl)
untersucht die Brownfield-Analyse vor der Implementierung die Teile des bestehenden
Systems, die der freigegebene Aufgabenplan betrifft.

Zwei Dokumente helfen, diese Erkenntnisse über einen Run hinaus wiederzufinden.

- Das [Quellenregister](../../.agdf/control/SOT_REGISTRY.md#physical-package-ownership)
  benennt die maßgebliche Quelle und ihre Nutzer. Im Beispiel liegen die Fachregeln im Core,
  die Oberfläche in Control UI und die MCP-Anbindung im Server.
- Der [Context Graph](../../.agdf/control/CONTEXT_GRAPH.md#cg-mcp-dispatch-adapter)
  hält fest, warum eine Entscheidung gilt. Der Knoten `CG-MCP-DISPATCH-ADAPTER` verknüpft
  betroffene Komponenten und frühere Beobachtungen mit der Regel, dass ein Verweis auf
  eine mögliche Aktion noch keine Berechtigung erteilt.

Menschen und Agenten pflegen diese Verweise nach dem [Context-Graph-Vertrag](../../plugins/agdf/meta/contracts/context-graph.md).
Beim Abschluss prüft der [Core](../../packages/core/lib/control-evaluation/closeout-readiness.js#L92)
die Angaben zum Projektwissen. Der [Abschlusstest](../../packages/core/test/run-closeout-command-test.js#L252)
prüft, dass eine als `open_gap` gemeldete Lücke den Abschluss verhindert.
Ob jede relevante Entscheidung im Graphen steht, bleibt eine fachliche Prüffrage.

## 3. Rückverfolgbarkeit

Die [Delivery Map](../../plugins/agdf/meta/contracts/control-scaffold.md#delivery-map) zeigt für
einen Run, welche Artefakte aufeinander aufbauen, welche Belege fehlen und welche Risiken
gemeldet wurden. Der [Core](../../packages/core/lib/control-evaluation/delivery-map.js#L21)
wertet dazu die [registrierten Beziehungen](../../packages/core/lib/control-evaluation/delivery-relationships.js)
aus. Sie führen von der freigegebenen Anforderung (UR) über Produktbeschreibung (PRD),
Lösungsentwurf (SD) und Aufgabenplan (TP) bis zum QA-Bericht, der den TP prüft.

Für Dokumente mit dem Vertrag `criteria-chain-v1` prüft AGDF auch die Zuordnung einzelner
Kriterien. Das Beispiel verwendet **fiktive IDs** für die Regel zur Fortsetzung.

| Stelle | Eintrag im Beispiel |
|---|---|
| PRD · Akzeptanzkriterium `AC-001` | Das Öffnen einer Entscheidung lässt den Freigabestatus unverändert. |
| [SD · Entscheidung](../../plugins/agdf/control/templates/artefacts/SD.md#7-acceptance-traceability) `SDD-001` | Die Übergabe fordert nur die Anzeige der Vorlage an. |
| [TP · Aufgabe](../../plugins/agdf/control/templates/artefacts/TP.md) `T-001` | Den Übergabepfad für eine ausstehende Entscheidung prüfen. |
| TP · Szenario `SCN-001` | Entscheidung öffnen. Die Vorlage wird angefordert, der gespeicherte Run bleibt unverändert. |
| TP · geplanter Beleg | Ergebnis des MCP-Tests mit Vergleich der Dateien vor und nach der Übergabe. |

Der Core vergleicht die IDs im [Lösungsentwurf](../../packages/core/lib/control-evaluation/traceability-readiness.js#L158)
und im [Aufgabenplan](../../packages/core/lib/control-evaluation/traceability-readiness.js#L225).
Für jedes Szenario prüft er unter anderem, ob eine bekannte Aufgabe, das erwartete Ergebnis
und eine Nachweisquelle angegeben sind. Der [Negativtest](../../packages/core/test/artifact-readiness-test.js#L180)
ersetzt eine Entscheidungs-ID durch `SDD-404`. Die Lücke blockiert die Freigabe.
Ein vollständig ausgefüllter Testplan lässt weiterhin offen, ob jemand den Test ausgeführt hat.

## 4. Änderungsfolgen

Für eine Revision bereits freigegebener Quellen ist entscheidend, **welche Aussage sich zuerst
ändert**. Eine reine Umbenennung der Schaltfläche und eine Änderung ihrer zulässigen Wirkung
können deshalb ganz unterschiedliche Folgen haben.

Angenommen, das Produktkriterium bleibt bestehen, aber die bisher freigegebene technische
Entscheidung im SD muss ersetzt werden. Die [Revisionsvorschau](../../packages/core/lib/control-state/run-revision.js#L170)
verlangt eine Begründung für die unveränderten vorgelagerten Quellen. Im Beispiel bleiben UR
und PRD nach dieser Prüfung freigegeben. Bei Anwendung der Revision müssen SD und TP neu
vorgelegt werden. Bisherige Erfüllungsnachweise für die Umsetzung und betroffene Prüfungen
werden neu bewertet. Code und Testdateien bleiben erhalten.

Die [Folgenberechnung](../../packages/core/lib/control-state/run-source-revisions.js#L108)
bestimmt die betroffenen Bindungen und die nötigen Freigaben bis hin zur
Qualitätssicherung (QA) und zur menschlichen Abnahme (UAT).
Sie folgt den [Regeln für Revisionen](../../plugins/agdf/meta/contracts/gate-transition.md#L73). Der
[Revisionstest](../../packages/core/test/run-source-revisions-test.js#L95) prüft unter anderem
den Erhalt früherer Freigaben und die Zurückweisung einer alten Vorlage. Die fachliche
Einschätzung, ob bereits die Produktzusage betroffen ist, muss der Prüfer begründen.

## 5. Codeanalyse

Für die Entwicklung **des Frameworks selbst** gibt es zwei spezialisierte Prüfungen.
Sie laufen in den jeweiligen Repository-Skripten. In einem Projekt, das AGDF installiert,
entsteht dadurch kein allgemeiner Codeindex.

| Werkzeug | Reichweite und Prüfung |
|---|---|
| [Paketgrenzen](../../scripts/check-package-boundaries.mjs#L12) | Acorn liest Importe und Re-Exporte der JavaScript-Module unter `packages/core/lib/`. Das Skript prüft erlaubte Abhängigkeiten, fehlende Ziele und Zyklen. Der [Architekturjob](../development/verification.md#inspect-or-reproduce-ci-work) führt es bei Pull Requests und Pushes auf `main` aus. Auch der [Test im sauberen Checkout](../../scripts/test-clean-checkout.mjs#L20) ruft es auf. |
| [Quellabhängigkeiten der Host-Prüfung](../../scripts/host-compatibility/run.mjs#L79) | `sourceClosure` verfolgt von ausgewählten Einstiegspunkten aus lokale Dateien und löst `#agdf-core` auf. Für berechnete Importausdrücke verlangt es eine Zuordnung im [Manifest](../../evals/host-compatibility/manifest.json#L44). [Tests](../../scripts/host-compatibility/test.mjs#L181) decken Zyklen und fehlende Zuordnungen ab. |

Im Beispiel findet `sourceClosure` ausgehend vom
[MCP-Dispatcher](../../packages/cli/lib/mcp-dispatch-runtime.js#L51) die Datei
[`cockpit-session.js`](../../packages/core/lib/control-inspect/cockpit-session.js).
Welche Funktionen diese Sitzung verwenden, lässt sich an den beiden Aufrufen
[im Cockpit](../../packages/cli/lib/mcp-dispatch-runtime.js#L54) und
[bei der Entscheidung](../../packages/cli/lib/mcp-dispatch-runtime.js#L195) nachlesen.
Die Dateiliste allein liefert diese Aufrufstellen nicht.

Der [lokale Versuch mit CodeGraph](../development/codegraph-versuch-2026-12-20.md) zeigt,
was ein zusätzlicher Symbolindex leisten könnte. Mit einer Pfadregel für `#agdf-core/*`
fand CodeGraph alle 7.795 untersuchten statischen Aufrufstellen. Die beiden dynamisch
eingebundenen Aufrufe fehlten in der separaten Prüfung. Für die Testauswahl bleiben deshalb
auch die betroffenen Laufzeitwege und die fachlichen Kriterien relevant.

## 6. Nachweisgültigkeit

Ein Review gilt für einen bestimmten Arbeitsstand. Die [Nachweisbindungen](../../packages/core/lib/control-state/evidence-bindings.js#L27)
verbinden den Bericht mit dem Run, der aufzeichnenden Operation und den vorausgesetzten
Artefakten. Pfade, Status und Prüfsummen erlauben dem Core, den Bezug beim späteren Lesen
[erneut zu prüfen](../../packages/core/lib/control-state/evidence-bindings.js#L104).

| Ergebnis | Bedeutung für den Reviewer |
|---|---|
| `current` | Die Zuordnung gilt für die geprüften Quellen. Prüfe zusätzlich das Urteil im Bericht und dessen Geltungsbereich. |
| `superseded` | Eine erfasste Fassung wurde abgelöst. Die frühere Bewertung bleibt historisch nachvollziehbar. |
| `applicability_unknown` | Der Bezug lässt sich nicht zuverlässig feststellen, etwa weil der Bericht fehlt oder geändert wurde. Kläre die Lücke vor einer Wiederverwendung. |

Der [Test der Nachweisbindungen](../../packages/core/test/evidence-bindings-test.js#L36)
ändert den Bericht zu Umsetzung und Tests (`CD+Tests`). Daraufhin zählt das bisherige
Code Review für den neuen Stand nicht mehr als erfüllt. Auch bei einer aktuellen Bindung
bleibt zu prüfen, ob der Test die betroffene Umgebung und das behauptete Verhalten abdeckt.
Das regelt der [Qualitätsvertrag](../../plugins/agdf/meta/contracts/quality.md#proportionate-tests-and-evidence).

## Zielbild für die Verbindung zum Code

Ein Entwickler ändert `createCockpitSessionService`. Idealerweise könnte er von dort bis zur
betroffenen Zusage und zum letzten passenden Testbericht navigieren. Die sechs Fähigkeiten
ließen sich dafür paarweise verbinden.

1. **Codeanalyse und Projektwissen.** Eine Suche könnte betroffene Funktionen, Aufrufer und
   passende Einträge im Quellenregister oder Context Graph vorschlagen. Unaufgelöste
   Laufzeitwege müssten sichtbar bleiben.
2. **Governance und Änderungsfolgen.** Ein Reviewer könnte bestätigen, welche
   Entscheidung die Funktion tatsächlich umsetzt. Bei einer Änderung am Übergabepfad
   könnte AGDF dann gezielt auf die Trennung von Fortsetzung und Freigabe hinweisen.
3. **Rückverfolgbarkeit und Nachweisgültigkeit.** Eine Ansicht könnte je Kriterium und
   Testszenario die zugehörige Testfunktion und deren letzte Ausführung zeigen.
   Anhand des Quellstands und der Testumgebung ließe sich beurteilen, ob das Ergebnis
   noch aussagekräftig ist. Freigaben blieben bei den bestehenden Entscheidungswegen.

Diese automatische Verknüpfung ist ein Vorschlag. Der Versuch hat weder CodeGraph als
Abhängigkeit eingeführt noch die Freigabe- oder Testregeln von AGDF verändert.
