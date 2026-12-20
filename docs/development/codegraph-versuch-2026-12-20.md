# CodeGraph im AGDF-Repository am 20. Dezember 2026

**Fragestellung.** Wie zuverlässig findet ein zusätzlicher Codeindex die Aufrufer einer
Funktion und die Tests, die bei einer Änderung relevant sein könnten?

**Ergebnis.** Für direkte JavaScript-Aufrufe half eine explizite Zuordnung der Importpfade.
Bei dynamisch geladenen Modulen und Integrationstests blieben Lücken. Ein Symbolindex
kann die Suche unterstützen. Über die erforderlichen Prüfungen entscheiden weiterhin
das betroffene Verhalten und die [Gültigkeit vorhandener Nachweise](../architecture/10-agdf-faehigkeiten.md#6-nachweisgültigkeit).

## Umfang des Versuchs

Der lokale Versuch verwendete [CodeGraph 1.6.7](https://github.com/colbymchenry/codegraph/releases/tag/v1.6.7)
in einer temporären Kopie der vier Pakete `core`, `cli`, `control-ui` und `mcp-server`.
Die Kopie enthielt 782 Quelldateien sowie ausgewählte Paket- und Konfigurationsdateien.
Das Archiv unter `.agdf/control/` blieb außen vor. CodeGraph lief mit separatem
Benutzerverzeichnis und deaktivierter Telemetrie. Die MCP-Abfragen erfolgten über einen
lokalen Testclient über die Standardein- und -ausgabe (stdio).

Die erste Indexierung dauerte einschließlich Prozessstart **19,7 Sekunden** und ergab
18.457 Knoten und 56.715 Beziehungen. Diese Zahlen beschreiben einen einzelnen Lauf
auf macOS. Ausgangspunkt war `baa337fd` mit zusätzlichen lokalen Änderungen.
Die temporäre Kopie, der Index und die Rohdaten wurden nach dem Versuch entfernt.
Der Commit allein reproduziert diesen Stand daher nicht vollständig.

## Statische Aufrufe

Für den Gegencheck erfasste Acorn 8.17.0 in 673 JavaScript-Dateien (`.js` und `.mjs`)
direkte Aufrufe von Funktionen, die das Zielmodul mit `export function` oder
`export async function` deklariert und das aufrufende Modul namentlich importiert.
Gezählt wurden eindeutige Kombinationen aus aufrufender Datei, Zeile, Zieldatei und
Funktionsname. Der Vergleich suchte für jede Kombination eine passende `calls`-Beziehung
im SQLite-Index.

| Importweg | Referenzmenge | Im Standardindex gefunden | Mit Pfadzuordnung gefunden |
|---|---:|---:|---:|
| Relativer Dateipfad | 7.188 | 7.188 | 7.188 |
| Alias `#agdf-core/*` aus dem CLI-Paket | 607 | 558 | 607 |
| **Gesamt** | **7.795** | **7.746** | **7.795** |

Der Unterschied betraf auch gleichnamige Funktionen. Bei zwei Aufrufen in
[`prepared-call-journal.js`](../../packages/cli/lib/mcp-lifecycle/prepared-call-journal.js#L129)
zeigte der Standardindex auf die [CLI-Funktion](../../packages/cli/lib/mcp-lifecycle/adapters/file-utils.js#L6).
Der [Import](../../packages/cli/lib/mcp-lifecycle/prepared-call-journal.js#L4) verweist aber
auf [`atomicWrite` im Core](../../packages/core/lib/owned-file-lock.js#L29).
Nach einer Neuindexierung mit folgender temporärer `jsconfig.json` stimmten beide Ziele.

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": { "#agdf-core/*": ["packages/core/lib/*"] }
  }
}
```

Die Messung zeigt, wie viele der erwarteten Zuordnungen der Graph enthält. Sie lässt
offen, wie viele zusätzliche Treffer falsch sind. TypeScript, JSX, dynamische Importe
und die tatsächliche Ausführung zur Laufzeit lagen außerhalb dieses Vergleichs.

## Grenzen bei der Suche nach Aufrufern und Tests

- **Dynamische Importe.** Bei `createCockpitSessionService` fehlten auch nach der
  Pfadzuordnung die Aufrufe in [Zeile 54](../../packages/cli/lib/mcp-dispatch-runtime.js#L54)
  und [Zeile 195](../../packages/cli/lib/mcp-dispatch-runtime.js#L195) des Dispatchers.
  Dort lädt der Code das Modul über `import()` in `Promise.all()`. Die vorhandene
  [Analyse für die Host-Kompatibilität](../../scripts/host-compatibility/run.mjs#L79)
  ermittelte die eingebundene Datei `cockpit-session.js`. Sie liefert keine Liste der Funktionsaufrufe.
- **Testauswahl.** Für `packages/cli/lib/mcp-dispatch-runtime.js` lieferte
  `codegraph affected` bei einer Suchtiefe von fünf Ebenen insgesamt 13 Dateipfade.
  [Generation](../../packages/mcp-server/test/generation.test.js#L22) und
  [Worker-Build](../../packages/mcp-server/test/worker-build.test.js#L26) fehlten.
  Beide Tests laden das Modul aus einer vorbereiteten Laufzeitumgebung über einen
  berechneten Pfad. Die Trefferliste allein wäre für diese Änderung zu eng gewesen.
- **Antwortumfang.** Bei der Frage nach Aufrufern von `createCodexContinuationAdmission`
  lieferte `codegraph_explore` 24.620 Zeichen einschließlich Quelltext. Das gezielt
  aktivierte `codegraph_callers` lieferte 731 Zeichen. Beide nannten die Aufrufer in
  [CLI](../../packages/cli/lib/mcp-dispatch-runtime.js#L140) und
  [Core](../../packages/core/lib/control-inspect/cockpit-session.js#L32).
  Die beiden Antworten enthalten unterschiedlich viel Information. Tokenverbrauch,
  Gesamtkosten und Zeitersparnis eines vollständigen Runs wurden nicht gemessen.

## Was ein erneuter Vergleich klären sollte

Für eine Wiederholung wären ein festgehaltener Dateistand, dieselben Abfragen vor und
nach der Pfadzuordnung sowie gespeicherte Treffer und Gegenbeispiele sinnvoll. Ein
separates Testprojekt zeigte, dass CodeGraph auch eine versionierte Datei unter
`.agdf/control/archive/` indexierte. Mit `{"exclude":[".agdf/control/"]}` in
`codegraph.json` blieb sie außerhalb des Index. Bei einer Untersuchung im Projektstamm
sollte die Auswahl deshalb aktuelle Implementierungen von historischen Beispielen trennen.

Die [Verbindung zwischen Funktionen, Kriterien und ausgeführten Tests](../architecture/10-agdf-faehigkeiten.md#zielbild-für-die-verbindung-zum-code)
bleibt ein Vorschlag. Der Versuch untersuchte die lokale Codesuche mit CodeGraph.
Eine Integration in AGDF oder ein Vergleich mit SpannerCG war nicht Gegenstand der Messung.
