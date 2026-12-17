# Wie zuverlässig gelang die Erweiterung um Echtzeitüberweisungen?

[Übersicht](README.md)

17. Dezember 2026 · Java 21 · Spring Boot 3.4.5 · JUnit Jupiter · Codex CLI 0.178.0

**Beide Lösungen bestanden alle 70 gemeinsamen Prüfungen.** GPT-OSS lieferte den ersten Entwurf in rund einem Viertel der Zeit. Qwens neue Tests entdeckten zwei Fehler mehr. Als wir später die Gebühren änderten, blieb nur bei Qwen die Unterscheidung zwischen Standard- und Echtzeitüberweisungen erhalten.

Die 70 gemeinsamen Prüfungen beantworten die Frage, ob die Software wie gefordert funktioniert. Die 16 eingebauten Fehler beantworten eine andere Frage. Wie gut warnen die neu geschriebenen Tests das Team, wenn sich später Fehler einschleichen?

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

Die 70 gemeinsamen Prüfungen setzen sich aus 44 bestehenden Tests und 26 unabhängigen Zusatzprüfungen zusammen. Hinzu kamen 13 eigene Tests von Qwen und 11 von GPT-OSS. Deshalb unterscheiden sich die Summen im Abschlusslauf. Vor dem Einbau der Fehler bestanden alle neuen Tests auf der gemeinsamen Vergleichsversion.

## Auftrag und Ausgangslage

Die bisherige Anwendung sollte zusätzlich Echtzeitüberweisungen über `POST /transfers/instant` anbieten. Dafür galt eine Obergrenze von 2.500 Euro. Nach Rundung und Begrenzung der bisherigen Gebühr kamen 1,25 Euro hinzu. Für Standardüberweisungen blieb die Grenze bei 10.000 Euro.

Jede Auftragsnummer darf nur einmal zu einer Buchung führen. Eine identische Wiederholung liefert den ursprünglichen Beleg. Ändert sich bei derselben Nummer der Betrag, die IBAN oder die Überweisungsart, muss die Anwendung einen Konflikt melden (HTTP 409). Eine ungültige Eingabe darf die Nummer nicht belegen.

Die Ausgangsanwendung war die geprüfte Qwen-Fassung aus dem vorherigen Test. Beide Modelle erhielten denselben Quelltext inklusive der 44 bestehenden Tests. Die Herkunft kann Qwen einen stilistischen Vorteil geben. Die Ergänzungen wurden an Kopien durchgeführt. Keine Bestandsprüfung, kein Datentyp und keine Build-Konfiguration wurden verändert. Einschließlich der Tests fügte Qwen 215 Zeilen hinzu und entfernte 11. GPT-OSS fügte 249 Zeilen hinzu und entfernte eine.

## Drei Befunde aus dem Code

**Gleichzeitige Aufträge.** Der unabhängige Test startet für jede von 20 IDs jeweils acht Standard- und acht Echtzeitaufträge gemeinsam. Erwartet werden eine Erstverarbeitung, sieben Wiederholungen derselben Art und acht Konflikte. Beide Services erfüllten diese Bedingung. Qwens eigener Test zählt nur die Erstverarbeitungen. Er unterscheidet bei der Zählung nicht zwischen einer Wiederholung und einem Konflikt.

**Instabiler Test bei GPT-OSS.** Der Test setzte voraus, dass die Anwendung immer zuerst den Standardauftrag verarbeitet. Tatsächlich durfte auch der Echtzeitauftrag zuerst ankommen. Bei 300 direkten Aufrufen der Testmethode mit jeweils neuer Instanz trat der Fehler zweimal auf. GPT-OSS erhielt die Fehlermeldung. Es lieferte nur die geänderte Testklasse zurück, obwohl drei Dateien angefordert waren. Wir ersetzten nur den Test. Der Anwendungscode blieb unverändert. Die Korrektur akzeptiert beide zulässigen Reihenfolgen.

**Spätere Tarifänderung.** Qwen speichert einen Eintrag mit Beleg und Überweisungsart. GPT-OSS vergleicht zur Unterscheidung die Gebühren und hält große Teile der Buchungslogik doppelt vor. In getrennten Kopien wurde ausschließlich der Zuschlag auf 0,00 EUR geändert. Bei 100 EUR waren beide Gebühren dann 0,75 EUR. Qwen meldete bei einem Wechsel der Überweisungsart in beiden Reihenfolgen einen Konflikt. GPT-OSS akzeptierte beide als Wiederholung. Diese Zusatzprobe betrifft eine mögliche Folgeanforderung und zählt nicht als Fehler der ursprünglichen Spezifikation.

![Ohne Zuschlag kosten beide Überweisungen 0,75 Euro. Qwen erkennt den Wechsel der Überweisungsart. GPT-OSS wertet den Auftrag als Wiederholung.](diagrams/05-tarif.svg)

## Welche Fehler würden bei späteren Änderungen auffallen?

Für jeden der 16 Fehler änderten wir genau eine Stelle in der gemeinsamen Vergleichsversion. Wir zählten nur Treffer der neuen Tests, die die Modelle für die Erweiterung geschrieben hatten. Die 44 bestehenden Tests blieben bei dieser Zählung außen vor. Die unabhängigen Tests erkannten alle 16 Fehler.

![Qwens Tests fanden 13 Fehler, die von GPT-OSS 11. Beide übersahen Fehler bei Rundung, Betrag und IBAN.](diagrams/03-testqualitaet.svg)

| Nr. | Eingebauter Fehler | Qwen | GPT-OSS nach Testkorrektur |
|---:|---|---|---|
| 01 | Zuschlag fehlt | erkannt | erkannt |
| 02 | Gesamtgebühr auf 12 EUR begrenzt | erkannt | erkannt |
| 03 | Zu niedrige Mindestgebühr | erkannt | erkannt |
| 04 | HALF_EVEN statt HALF_UP | übersehen | übersehen |
| 05 | 2500 EUR unzulässig | erkannt | erkannt |
| 06 | Echtzeitlimit entfällt | erkannt | erkannt |
| 07 | Standardlimit auf 2500 gesenkt | erkannt | übersehen |
| 08 | 0,01 EUR unzulässig | erkannt | erkannt |
| 09 | Gleiche Daten trotz Moduswechsel akzeptiert | erkannt | erkannt |
| 10 | Nur Standard nach Echtzeit erlaubt | erkannt | erkannt |
| 11 | Nur Echtzeit nach Standard erlaubt | erkannt | erkannt |
| 12 | Geänderter Betrag akzeptiert | übersehen | übersehen |
| 13 | Geänderte IBAN akzeptiert | übersehen | übersehen |
| 14 | Wiederholung als Erstauftrag | erkannt | erkannt |
| 15 | Konflikt löscht Erstauftrag | erkannt | übersehen |
| 16 | Zuschlag bei Wiederholung fehlt | erkannt | erkannt |

Beide Modelle übersahen in ihren Tests dieselben drei Risiken. Bei einem halben Cent rundete die Anwendung nach einer anderen Regel (`HALF_EVEN` statt `HALF_UP`). Außerdem akzeptierte sie bei derselben Auftragsnummer einen geänderten Betrag oder eine geänderte IBAN. Die verdeckten Tests `rounding`, `changedAmount` und `changedIban` sollten daher für die weitere Arbeit erhalten bleiben.

## Einordnung für AGDF

Für diesen Fall empfiehlt sich vor einer QA-Freigabe eine getrennte Prüfung der unveränderten Bestandstests, der neuen Anforderungen und der Zuverlässigkeit neu erzeugter Tests. Ein einmaliger erfolgreicher Testlauf allein hätte den instabilen Test übersehen. Erst die geänderte Gebühr zeigte, dass GPT-OSS die Überweisungsart vom Preis abhängig gemacht hatte.

Die CLI erzeugte die Java-Dateien anhand eines identischen Prompts. Ein separater Testrunner kompilierte sie mit javac und führte sie mit JUnit Console aus. Spring MockMvc verwendet den Spring-Kontext ohne echten Netzwerkport. Maven, persistente Speicherung, Mehrinstanzbetrieb und ein vollständiger AGDF-Freigabedurchlauf wurden nicht getestet. Der Vergleich gilt für dieses synthetische Beispiel. Er liefert keine allgemeine Rangfolge der Modelle.

## Technischer Anhang zum Archiv `STACKIT_Brownfield_Java.zip`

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
