# Versuchsplan und Grenzen

[Übersicht](README.md) · [Prüfmatrix](05-pruefmatrix.md)

## Was wir verglichen haben

Beide Modelle erhielten dieselben Aufgaben. Wir prüften getrennt, was sie vorschlugen, ob der erzeugte Code funktionierte und welche Fehler ihre eigenen Tests erkannten. Anschließend haben wir die Freigaberegeln direkt in AGDF geprüft.

| Versuch | Aufgabe | Was wir geprüft haben |
|---|---|---|
| [Arbeitsaufträge und Freigaben](02-agdf.md) | Je Modell 28 Fälle und sechs Wiederholungen | Erkennt das Modell die Absicht und schlägt es nur zulässige Schritte vor? |
| [Neuentwicklung](03-greenfield.md) | Einen Überweisungsdienst erstellen und einmal überarbeiten | Lässt sich die Anwendung ausführen und stimmen die Ergebnisse? |
| [Erweiterung](04-brownfield.md) | Echtzeitüberweisungen ergänzen | Bleibt das bisherige Verhalten erhalten und erkennen die neuen Tests Fehler? |
| [Freigaben in AGDF](08-qa-durchsetzung.md) | 15 Befehle in einem isolierten Projekt ausführen | Wann verweigert AGDF den Abschluss und wann lässt es ihn zu? |

![Das Projektteam legt die Anforderungen fest. AGDF gibt die Regeln vor. Codex nutzt über LiteLLM die beiden auf STACKIT bereitgestellten Modelle.](diagrams/01-aufbau.svg)

## Was die Modelle sehen und ändern konnten

1. Die Modelle lieferten ihren Java-Code als Text. Ein separates Programm erstellte daraus Dateien, übersetzte den Code und führte die Tests aus.
2. Vor der ersten Abgabe kannten die Modelle die unabhängigen Tests nicht. Bei einer Überarbeitung konnten sie Fehlermeldungen auswerten. Manuelle Korrekturen sind gesondert gekennzeichnet.
3. Für die Erweiterung erhielten beide die korrigierte Qwen-Lösung mit 44 Tests. Der vertraute Programmierstil könnte Qwen einen Vorteil verschafft haben. GPT-OSS überarbeitete nachträglich einen eigenen Test.
4. Zur Bewertung der Tests bauten wir in eine gemeinsame Vergleichsversion jeweils einen Fehler ein. Wir zählten, wie oft ein zuvor erfolgreicher Test daraufhin scheiterte. Dieses Verfahren heißt Mutationstest. Die 16 ausgewählten Fehler pro Aufgabe decken nur einen Teil der möglichen Fehler ab.

Bei den Modellaufrufen erlaubten wir nur Lesezugriff. Erst im separaten Versuch mit der AGDF-Kommandozeile (CLI) durfte das Testprogramm Dateien ändern. Dafür nutzten wir simulierte Freigaben und ein eigenes Testprojekt.

## Technische Umgebung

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

## Wie die Zeiten zu lesen sind

Für die AGDF-Aufgaben waren die Anweisungen und die geforderten Antwortformate je Fall identisch. Die Messung umfasst Programmstart, Netzwerk, Wartezeit, Verarbeitung und Ausgabe. Die Anfragen liefen teilweise gleichzeitig. Die Dienste waren unterschiedlich konfiguriert. Die Zeiten gelten daher für diesen Aufbau. Kosten haben wir nicht ermittelt.

## Grenzen des Versuchs

Die Modelle erhielten die AGDF-Regeln direkt. Ob ein installiertes Plugin bei einem Auftrag selbstständig startet, blieb offen. Wir haben auch keinen vollständigen Ablauf vom ersten Auftrag bis zur Veröffentlichung durchgespielt.

Die Beispielanwendung speichert Daten nur bis zum nächsten Neustart. Der Betrieb auf mehreren Servern, die Wiederherstellung nach Ausfällen, die Sicherheit und die regulatorische Eignung waren nicht Gegenstand der Prüfung.
