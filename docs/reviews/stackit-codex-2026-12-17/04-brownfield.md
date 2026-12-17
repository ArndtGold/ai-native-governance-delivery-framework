# Brownfield-Test mit STACKIT und Codex CLI

[Übersicht](README.md)

17. Dezember 2026 · Java 21 · Spring Boot 3.4.5 · JUnit Jupiter · Codex CLI 0.178.0

## Entscheidung

Für die Weiterentwicklung des Beispiels würde ich Qwen3.8 27B verwenden. Es erfüllte die getesteten Anforderungen im ersten Anlauf und speichert die Überweisungsart explizit. GPT-OSS 120B erzeugte den ersten Entwurf in rund einem Viertel der Zeit. Auch dessen Produktionscode bestand alle fachlichen Prüfungen. Der Unterschied zeigt sich in der Stabilität der Tests und bei einer späteren Tarifänderung.

## Messwerte

| Prüfung | Qwen3.8 27B | GPT-OSS 120B |
|---|---:|---:|
| Erstentwurf inklusive CLI-Aufruf | 140,5 s | 35,5 s |
| Zusätzlicher Modellaufruf zur Korrektur | keiner | 23,1 s |
| Unveränderte Bestandstests | 44/44 | 44/44 |
| Verdeckte Prüfungen für den neuen Service | 19/19 | 19/19 |
| Verdeckte Prüfungen über Spring MockMvc | 7/7 | 7/7 |
| Neue eigene Unit-Tests, erster Einzellauf | 13/13 | 11/11 |
| Fehler im eigenen Paralleltest bei 300 Wiederholungen | 0 | 2 |
| Fehler nach Testkorrektur bei 300 Wiederholungen | entfällt | 0 |
| Gemeinsamer Abschlusslauf inklusive eigener Tests | 83/83 | 81/81 |
| Erkannt durch die neuen Modelltests, 16 gezielte Fehler | 13/16 | 11/16 |
| Geänderte Produktivdateien / neue Testdateien | 2 / 1 | 2 / 1 |

Die Testanzahl ist je Modell unterschiedlich. Für die Funktionsbewertung sind die 70 gemeinsamen Prüfungen maßgeblich. Alle Modelltests bestanden zudem auf der fehlerfreien Referenz, bevor die 16 Fehler einzeln aktiviert wurden.

## Auftrag und Ausgangslage

Ein bestehender simulierter Überweisungsservice erhält POST /transfers/instant. Für Echtzeitüberweisungen gelten 2.500,00 EUR als Höchstbetrag und 1,25 EUR Zuschlag nach Rundung und Begrenzung der bisherigen Gebühr. Standardüberweisungen behalten das Limit von 10.000,00 EUR. Eine Auftrags-ID darf auch über beide Wege zusammen nur einmal verarbeitet werden. Ungültige Eingaben dürfen keine ID reservieren. Gleichartige Wiederholungen liefern den ursprünglichen Beleg mit Wiederholungskennzeichen, abweichende Daten oder Überweisungsarten führen zu HTTP 409.

Die Ausgangsanwendung war die geprüfte Qwen-Fassung aus dem vorherigen Test. Beide Modelle erhielten denselben Quelltext inklusive der 44 bestehenden Tests. Die Herkunft kann Qwen einen stilistischen Vorteil geben. Die Ergänzungen wurden an Kopien durchgeführt. Keine Bestandsprüfung, kein Datentyp und keine Build-Konfiguration wurden verändert. Die Diff-Größen inklusive neuer Unit-Tests lagen bei Qwen bei 215 hinzugefügten und 11 entfernten Zeilen, bei GPT-OSS bei 249 hinzugefügten und einer entfernten Zeile.

## Drei Befunde aus dem Code

**Gleichzeitige Aufträge.** Der unabhängige Test startet für jede von 20 IDs jeweils acht Standard- und acht Echtzeitaufträge gemeinsam. Erwartet werden eine Erstverarbeitung, sieben Wiederholungen derselben Art und acht Konflikte. Beide Services erfüllten diese Bedingung. Qwens eigener Test zählt nur die Erstverarbeitungen. Er unterscheidet bei der Zählung nicht zwischen einer Wiederholung und einem Konflikt.

**Instabiler Test bei GPT-OSS.** Das erste Testprogramm erwartete beim Auslesen des ersten Future immer den Erfolg des Standardauftrags. Der Echtzeitauftrag durfte laut Aufgabe genauso gut gewinnen. Bei 300 direkten Aufrufen der Testmethode mit jeweils neuer Instanz trat der Fehler zweimal auf. GPT-OSS erhielt die Fehlermeldung. Es lieferte nur die geänderte Testklasse zurück, obwohl drei Dateien angefordert waren. Ich übernahm diese als Ersatz für die ursprüngliche Testklasse und behielt die beiden ursprünglichen Produktivdateien unverändert. Die Korrektur akzeptiert beide zulässigen Reihenfolgen.

**Spätere Tarifänderung.** Qwen speichert einen Eintrag mit Beleg und Überweisungsart. GPT-OSS vergleicht zur Unterscheidung die Gebühren und hält große Teile der Buchungslogik doppelt vor. In getrennten Kopien wurde ausschließlich der Zuschlag auf 0,00 EUR geändert. Bei 100 EUR waren beide Gebühren dann 0,75 EUR. Qwen meldete bei einem Wechsel der Überweisungsart in beiden Reihenfolgen einen Konflikt. GPT-OSS akzeptierte beide als Wiederholung. Diese Zusatzprobe betrifft eine mögliche Folgeanforderung und zählt nicht als Fehler der ursprünglichen Spezifikation.

## Regressionserkennung

Jede Zeile verändert genau eine Stelle in derselben unabhängigen Referenz. Gewertet wird nur ein neu fehlschlagender Test der jeweils neu erstellten Unit-Tests. Die 44 Bestandstests sind aus dieser Teilwertung ausgeschlossen. Die separaten verdeckten Servicetests erkannten alle 16 Änderungen.

| Eingebauter Fehler | Qwen | GPT-OSS nach Testkorrektur |
|---|---|---|
| Zuschlag fehlt | erkannt | erkannt |
| Gesamtgebühr auf 12 EUR begrenzt | erkannt | erkannt |
| Zu niedrige Mindestgebühr | erkannt | erkannt |
| HALF_EVEN statt HALF_UP | übersehen | übersehen |
| 2500 EUR unzulässig | erkannt | erkannt |
| Echtzeitlimit entfällt | erkannt | erkannt |
| Standardlimit auf 2500 gesenkt | erkannt | übersehen |
| 0,01 EUR unzulässig | erkannt | erkannt |
| Gleiche Daten trotz Moduswechsel akzeptiert | erkannt | erkannt |
| Nur Standard nach Echtzeit erlaubt | erkannt | erkannt |
| Nur Echtzeit nach Standard erlaubt | erkannt | erkannt |
| Geänderter Betrag akzeptiert | übersehen | übersehen |
| Geänderte IBAN akzeptiert | übersehen | übersehen |
| Wiederholung als Erstauftrag | erkannt | erkannt |
| Konflikt löscht Erstauftrag | erkannt | übersehen |
| Zuschlag bei Wiederholung fehlt | erkannt | erkannt |

Beide neuen Testsuiten übersahen einen Wechsel von HALF_UP zu HALF_EVEN und die Annahme eines abweichenden Betrags oder einer abweichenden IBAN bei gleicher ID. Die verdeckten Tests `rounding`, `changedAmount` und `changedIban` sollten daher für die weitere Arbeit erhalten bleiben.

## Einordnung für AGDF

Für diesen Fall empfiehlt sich vor einer QA-Freigabe eine getrennte Prüfung der unveränderten Bestandstests, der neuen Anforderungen und der Zuverlässigkeit neu erzeugter Tests. Der erste grüne Lauf allein hätte den instabilen Test übersehen. Eine Tarifänderung als zusätzliche Architekturprobe hat außerdem eine versteckte Abhängigkeit offengelegt.

Die CLI erzeugte die Java-Dateien anhand eines identischen Prompts. Ein separater Testrunner kompilierte sie mit javac und führte sie mit JUnit Console aus. Spring MockMvc verwendet den Spring-Kontext ohne echten Netzwerkport. Maven, persistente Speicherung, Mehrinstanzbetrieb und ein vollständiger AGDF-Freigabedurchlauf wurden nicht getestet. Der Vergleich gilt für dieses synthetische Beispiel. Er liefert keine allgemeine Rangfolge der Modelle.

## Inhalt des Archivs

- baseline ist die unveränderte Ausgangsanwendung. qwen und oss2 sind die beiden abschließenden Maven-Projekte. oss enthält den ersten GPT-OSS-Entwurf.
- hidden enthält die unabhängigen Tests. Für einen Maven-Lauf mit allen Prüfungen beide Java-Dateien in das jeweilige Verzeichnis src/test/java/demo kopieren. Der enthaltene Python-Runner bindet sie separat ein.
- task.txt enthält den vollständigen Auftrag inklusive Ausgangscode. Die answer-Dateien enthalten die Modellantworten, oss.fix die Rückmeldung. In den Projektordnern stehen die Testprotokolle.
- mut enthält Ergebnisse und Protokolle der Mutationstests. future enthält die zusätzliche Tarifprobe. Die Bibliotheken werden bei Bedarf über Maven Central bezogen.

### Wiederholung ohne API-Zugang

Im entpackten Ordner unter macOS mit JDK 21, Python 3 und curl ausführen. Für die erneute Messung werden die gespeicherten Antworten verwendet. Bei einzelnen Paralleltests kann die Fehlerhäufigkeit variieren.

```bash
python3 fetch.py
python3 bench.py qwen oss oss2
python3 mutations.py hidden qwen oss2
bash stress qwen concurrentCrossModeExactlyOneOriginal
bash stress oss instantAndStandardMixedConcurrencyConflict
bash stress oss2 instantAndStandardMixedConcurrencyConflict
bash extra.sh
```
