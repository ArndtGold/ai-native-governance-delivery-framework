# Java und Spring Boot mit STACKIT

[Übersicht](README.md)

17. Dezember 2026 · Codex CLI 0.178.0 · Java 21.0.5 · Spring Boot 3.4.5 · JUnit Jupiter

## Empfehlung

Für den nächsten begrenzten Java-Piloten würde ich Qwen3.8 27B wählen. Erst nach der Korrekturrunde erfüllt seine Abgabe alle geprüften Anforderungen. GPT-OSS 120B lieferte schneller. Seine zweite Abgabe war wegen eines neu eingeführten Compilerfehlers nicht mehr ausführbar. Das Ergebnis gilt für diese einzelne Aufgabe und die getesteten Konfigurationen.

## Aufgabe und Versuchsaufbau

Beide Modelle erhielten dieselbe Spezifikation für einen simulierten EUR-Überweisungsservice mit POST /transfers. Ein Wiederholungsauftrag soll denselben Beleg mit replay=true liefern. Eine abweichende IBAN oder Summe bei gleicher ID führt zu HTTP 409. Die Übung enthält keine echten Zahlungen, Kontodaten oder Kontostände. Die IBAN-Prüfung umfasst nur das vereinbarte Format. Die Speicherung endet beim Prozessneustart.

Vorgegeben waren zwei Datentypen, die Anwendungsklasse und der Build-Rahmen. Jedes Modell erzeugte Service, REST-Controller und eigene Unit-Tests über die Codex CLI mit STACKIT und LiteLLM. Ein externer Testrunner extrahierte die drei Java-Blöcke und führte sie aus. Die Modelle selbst hatten keinen Zugriff auf die versteckten Testquellen. Beide erhielten je eine Überarbeitungsmöglichkeit mit der vorherigen Antwort und den verfügbaren Fehlerausgaben. Die unabhängigen Prüfungen wurden vor der Auswertung erstellt. Die 16 Mutationen sind handverlesen und kein standardisierter Benchmark.

## Ergebnis nach Abgabe

| Kriterium | Qwen 1 | GPT-OSS 1 | Qwen 2 | GPT-OSS 2 |
|---|---:|---:|---:|---:|
| Generierungsdauer einschließlich CLI | 172,3 s | 26,2 s | 71,7 s | 27,8 s |
| Gesamtprojekt kompiliert | Nein | Ja | Ja | Nein |
| Eigene Unit-Tests | 13/14 isoliert | 6/9 | 14/14 | nicht ausführbar |
| Verdeckte Servicetests | 22/22 isoliert | 19/22 | 22/22 | nicht ausführbar |
| Verdeckte MockMvc-Tests | entfällt | 6/7 | 7/7 | entfällt |
| Zusätzlicher Paralleltest über MockMvc | entfällt | bestanden | bestanden | entfällt |

**Qwen.** Der erste Controller importierte HttpMessageNotReadableException aus dem falschen Paket. Die Prüfung des separat kompilierten Service zeigte zusätzlich einen widersprüchlichen Test. Er erwartete für jede parallele Anfrage replay=false, obwohl nur eine Erstverarbeitung zulässig war. Qwen erhielt ausschließlich die Compilerdiagnose und korrigierte beide Fehler. Der abschließende gemeinsame Lauf des gelieferten Projekts bestand 44 von 44 Tests.

**GPT-OSS.** Im ersten Entwurf fehlte ein Test zur geforderten Mindestanzahl von zehn. Der Service lehnte 1.230 trotz exakter Cent-Darstellung ab und lieferte an den Gebührengrenzen 0.5 und 12.0. Die Werte sind numerisch richtig, die vorgeschriebenen zwei Nachkommastellen fehlen jedoch. Die Tests enthielten unzutreffende Erwartungen an die ID und verwendeten 123.456 als angeblich zulässigen Betrag. Die Überarbeitung verwendete achtmal die nicht existierende Java-Methode BigDecimal.valueOf(String), fünfmal im Service und dreimal im Test.

**Separate Diagnose.** Nur in einer Kopie habe ich diese acht Aufrufe durch new BigDecimal(String) ersetzt. Ergebnis 9/10 eigene Tests und 26/29 verdeckte Tests. Der Service verwarf weiterhin 1.230 und akzeptierte in der IBAN auch Tabulatoren. Diese Kopie wurde nicht als erfolgreiche Modellabgabe gewertet.

## Regressionserkennung

Jede Testsuite lief zuerst gegen dieselbe fehlerfreie Referenz und anschließend gegen 16 einzelne Änderungen an dieser Referenz. Eine Änderung zählt nur, wenn mindestens eine zuvor erfolgreiche Testmethode neu fehlschlägt. Die unabhängigen Servicetests erkannten alle 16 Änderungen. Qwens zweite Suite hatte keine Fehler auf der Referenz. GPT-OSS hatte bereits drei Fehler im ersten Versuch und einen in der mechanisch reparierten Kopie. Deren Werte sind diagnostische Untergrenzen für neu erkennbaren Fehleralarm, keine regulären Mutationsergebnisse einer vollständig grünen Testsuite.

| Eingebauter Fehler | Qwen 2 | GPT-OSS 1 | GPT-OSS 2 mit manueller Syntaxkorrektur |
|---|---|---|---|
| Gebührensatz 1 % | erkannt | übersehen | erkannt |
| HALF_EVEN statt HALF_UP | erkannt | übersehen | übersehen |
| Gebührenminimum entfällt | erkannt | übersehen | übersehen |
| Gebührenlimit entfällt | erkannt | übersehen | übersehen |
| Untergrenze 0,01 abgelehnt | erkannt | erkannt | erkannt |
| Obergrenze 10000 abgelehnt | erkannt | erkannt | erkannt |
| 1.230 unzulässig | erkannt | übersehen | übersehen |
| Bruchteile eines Cent gerundet | erkannt | erkannt | erkannt |
| ID ohne Trim | erkannt | übersehen | erkannt |
| ID ohne Groß-/Kleinschreibung | erkannt | übersehen | erkannt |
| IBAN ohne Leerzeichenbereinigung | erkannt | erkannt | erkannt |
| Fremdes IBAN-Land akzeptiert | erkannt | erkannt | erkannt |
| Doppelauftrag als Erstauftrag | erkannt | erkannt | erkannt |
| Geänderter Betrag ohne Konflikt | erkannt | erkannt | erkannt |
| Geänderte IBAN ohne Konflikt | erkannt | übersehen | übersehen |
| Konflikt überschreibt Original | erkannt | übersehen | übersehen |
| **Erkannt** | **16/16** | **7/16** | **10/16** |

## Parallelität und technische Grenzen

Für jede ausführbare Variante sendete Spring MockMvc zehn Gruppen mit je 16 zeitgleich gestarteten Requests. Jede Gruppe erhielt genau einmal HTTP 201 und fünfzehnmal HTTP 200 mit passendem Replay-Kennzeichen. Dies prüft die Spring-Verarbeitung im Anwendungsprozess. Der zusätzliche Versuch mit einer echten Tomcat-Netzwerkverbindung scheiterte beim Öffnen des Ports an der Sandbox. Dauerhaftigkeit, Verteilung auf mehrere Instanzen und Last unter Produktionsbedingungen sind offen.

Die Ausführung erfolgte mit javac und dem JUnit-Platform-Console-Launcher. Maven konnte in der Testumgebung die Plugins nicht auflösen. Das mitgelieferte Maven-Projekt verwendet dieselben geprüften Java-Quellen. Der Maven-Build selbst wurde nicht bestätigt. Die Modellaufrufe liefen über den bestehenden Qwen-Dienst und einen temporären GPT-OSS-Dienst. Diese Auswertung prüft Implementierung und Tests, keinen durchgängigen AGDF-Freigabeprozess.

## Inhalt des ZIP-Archivs

- projekt enthält die korrigierte Qwen-Lösung mit den unabhängigen Prüfungen. Mit JDK 21 und Maven im Ordner projekt den Befehl `mvn test` ausführen.
- benchmark enthält Aufgabenstellung, beide Originalabgaben, Feedback, Diagnosekopie, Referenz, Testquellen und Protokolle. Die Ordner oss und qwen bezeichnen den ersten Versuch, oss2 und qwen2 den zweiten Versuch.
- Die Ergebnisdateien unter benchmark/mut nennen je Mutation die neu fehlgeschlagenen Testmethoden. Zum Wiederholen in einem frischen Verzeichnis unter macOS oder Linux mit JDK 21, Python 3 und curl die folgenden Befehle im entpackten Ordner benchmark ausführen. Die Abhängigkeiten werden aus Maven Central heruntergeladen.

```bash
python3 fetch.py
bash test qwen2
python3 mutations.py hidden qwen2 oss diagnosis
```
