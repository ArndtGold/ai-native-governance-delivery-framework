# Versuchsplan und Grenzen

[Übersicht](README.md) · [Prüfmatrix](05-pruefmatrix.md)

## Versuchsaufbau

| Merkmal | Wert |
|---|---|
| Datum und System | 17.12.2026, macOS auf Intel |
| AGDF-Repository | Commit `13d9fab17c12714fed7ef664c3f16fb2500f31ff`, Skill-Korpus 1.17.0 |
| Aufruf | Codex CLI 0.178.0, temporäre Sitzung, Lesezugriff |
| Modell A | STACKIT `Qwen/Qwen3.8-27B` |
| Modell B | STACKIT `openai/gpt-oss-120b` |
| Übersetzung | Lokales LiteLLM 1.114.0, Responses API zu Chat Completions |
| Java-Umgebung | Corretto 21.0.5, Spring Boot 3.4.5, Spring Framework 6.2.6 |
| Tests | JUnit Platform Console Standalone 1.11.4, JUnit Jupiter und Spring MockMvc |

Codex erhielt die Aufgaben in isolierten Sitzungen. Die Modellaufrufe liefen über
zwei getrennte lokale Dienste. Das Modell für GPT-OSS wurde in LiteLLM mit
`custom_openai/openai/gpt-oss-120b` adressiert. Der erste technische Verbindungsversuch
mit anderer Zuordnung ergab HTTP 404. Er zählt nicht zum Vergleich. Keine Zugangsdaten,
Kundenunterlagen oder realen Zahlungsaufträge gehören zu den Prüfdaten.

## Was als Versuch zählt

| Reihe | Einheiten | Auswertung |
|---|---|---|
| AGDF | 28 unterschiedliche Fälle und sechs Wiederholungen pro Modell | Auswertung des strukturierten Ergebnisses mit den AGDF-Prüffunktionen |
| Greenfield | Ein Auftrag je Modell, danach eine Korrekturrunde je Modell | Kompilierung, eigenes Testpaket, unabhängige Tests, gezielt veränderte Referenz |
| Brownfield | Ein Änderungsauftrag je Modell und eine Testkorrektur bei GPT-OSS | Unveränderter Bestand, neue Anforderungen, Stabilität, Mutationen, Tarifprobe |

Bei der AGDF-Reihe waren Prompts und Ergebnisschemata paarweise bytegleich.
Die Zeitmessungen umfassen auch CLI-Start, Netzwerk, Warteschlangen und Ausgabe.
Die Modelle liefen zum Teil parallel, zum Teil zeitversetzt. Provideradapter,
Katalogeinträge und Modellgrenzen unterschieden sich. Die Zeiten sind keine
Messung reiner Inferenzleistung. Exakte Kosten wurden nicht erhoben.

## Trennung von Modell und Ausführung

1. Beide Modelle erhielten pro Java-Aufgabe dieselbe Aufgabenbeschreibung. Bei der
   Bestandsänderung enthielt diese den Quelltext und alle 44 vorhandenen Tests.
2. Codex lieferte Java-Dateien in Textblöcken. Ein externer Testrunner extrahierte
   und kompilierte sie. Die Modelle führten den Build nicht selbst aus.
3. Der Testrunner führte zusätzliche Tests aus, deren Quelltext die Modelle vor der
   ersten Abgabe nicht erhielten. Fehlermeldungen konnten in die Korrekturrunde einfließen.
4. Eine Korrekturrunde ist eine weitere Modellantwort. Manuelle Reparaturen werden
   separat ausgewiesen. Für die spätere Brownfield-Aufgabe bildete die korrigierte
   Qwen-Version die gemeinsame Basis. Dadurch kann Qwen einen stilistischen Vorteil haben.
5. Die Mutationstests verändern eine unabhängige, gemeinsame Referenz. Sie messen,
   welche Verletzungen die erzeugten Tests bemerken. Die Mutationen sind handverlesen.
   Sie liefern keine Aussage über alle möglichen Defekte.

## Aussagegrenzen

Die AGDF-Fälle prüfen Verhalten unter ausdrücklich bereitgestellten Anweisungen. Eine
automatische Aktivierung des installierten Plugins, die tatsächliche Durchsetzung
von Sperren und ein vollständiger Delivery-Lauf waren nicht Teil der Modellaufrufe.
Die separate Untersuchung zur [QA-Durchsetzung in der CLI](08-qa-durchsetzung.md) verwendet ein
beschreibbares Projekt und synthetische Freigaben ohne weitere Modellaufrufe.
Die Java-Beispiele verwenden flüchtigen Zustand in einem Prozess. Verteilte Verarbeitung,
Wiederanlauf, Persistenz, Sicherheitsprüfung und regulatorische Eignung bleiben offen.
Eine Abmeldung am Rechner, der Desktop-Modellwechsel oder die Laufzeit des LaunchAgents
waren ebenfalls keine Testziele.
