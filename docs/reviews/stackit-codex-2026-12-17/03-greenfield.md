# Wie gut gelang die Neuentwicklung des Überweisungsdienstes?

[Übersicht](README.md)

17. Dezember 2026 · Codex CLI 0.178.0 · Java 21.0.5 · Spring Boot 3.4.5 · JUnit Jupiter

## Empfehlung

**Erst nach einer Überarbeitung bestand Qwens Lösung alle 44 Tests.** GPT-OSS lieferte den ersten Entwurf schneller. In der zweiten Fassung führte es jedoch einen neuen Fehler ein, der die Ausführung verhinderte. Deshalb empfehlen wir für die nächste vergleichbare Aufgabe einen Pilotversuch mit Qwen.

## Aufgabe und Versuchsaufbau

Der Dienst sollte einen Überweisungsauftrag nur einmal verarbeiten. Ging dieselbe Anfrage erneut ein, sollte er den ursprünglichen Beleg als Wiederholung kennzeichnen (`replay=true`). Bei derselben Auftragsnummer, aber einer anderen IBAN oder einem anderen Betrag sollte er einen Konflikt melden (HTTP 409).

Die Schnittstelle hieß `POST /transfers`. Der Dienst prüfte nur das vereinbarte IBAN-Format. Er speicherte Daten bis zum Neustart. Wir verwendeten weder echte Kontodaten noch echte Zahlungen.

Beide Modelle erhielten denselben technischen Rahmen mit zwei Datentypen und einer Anwendungsklasse. Sie sollten die Geschäftslogik, die Schnittstelle und eigene Tests für einzelne Programmteile (Unit-Tests) liefern. Ein separates Programm führte den Code und die vorab erstellten unabhängigen Tests aus. Beide Modelle durften ihren ersten Entwurf anhand der Fehlermeldungen einmal überarbeiten.

## Was sich nach der Korrektur änderte

Die Ziffern 1 und 2 stehen für die erste und die überarbeitete Fassung. Bei Qwen ließ sich anfangs nur die Geschäftslogik getrennt von der Schnittstelle prüfen. Die 44 erfolgreichen Prüfungen der zweiten Fassung verteilen sich auf 14 eigene Tests, 22 unabhängige Tests der Geschäftslogik, sieben Schnittstellentests und einen Test mit gleichzeitigen Anfragen.

| Kriterium | Qwen 1 | GPT-OSS 1 | Qwen 2 | GPT-OSS 2 |
|---|---:|---:|---:|---:|
| Generierungsdauer einschließlich CLI | 172,3 s | 26,2 s | 71,7 s | 27,8 s |
| Gesamtprojekt kompiliert | Nein | Ja | Ja | Nein |
| Eigene Unit-Tests | 13/14 isoliert | 6/9 | 14/14 | nicht ausführbar |
| Verdeckte Servicetests | 22/22 isoliert | 19/22 | 22/22 | nicht ausführbar |
| Verdeckte MockMvc-Tests | entfällt | 6/7 | 7/7 | entfällt |
| Zusätzlicher Paralleltest über MockMvc | entfällt | bestanden | bestanden | entfällt |

**Qwen.** Ein Fehler in der Schnittstelle verhinderte zunächst die Ausführung der gesamten Anwendung. Qwen hatte `HttpMessageNotReadableException` aus dem falschen Java-Paket eingebunden. Die Prüfung des separat kompilierten Service zeigte zusätzlich einen widersprüchlichen Test. Er erwartete für jede parallele Anfrage replay=false, obwohl nur eine Erstverarbeitung zulässig war. Qwen erhielt ausschließlich die Compilerdiagnose und korrigierte beide Fehler. Der abschließende gemeinsame Lauf des gelieferten Projekts bestand 44 von 44 Tests.

**GPT-OSS.** Im ersten Entwurf fehlte ein Test zur geforderten Mindestanzahl von zehn. Der Service lehnte die Eingabe `1.230` ab, obwohl sie genau 1,23 Euro entspricht und lieferte an den Gebührengrenzen 0.5 und 12.0. Die Werte sind numerisch richtig, die vorgeschriebenen zwei Nachkommastellen fehlen jedoch. Die Tests enthielten unzutreffende Erwartungen an die ID und verwendeten 123.456 als angeblich zulässigen Betrag. Die Überarbeitung verwendete achtmal die nicht existierende Java-Methode BigDecimal.valueOf(String), fünfmal im Service und dreimal im Test.

**Manuelle Nachprüfung.** In einer separaten Kopie ersetzten wir die acht Aufrufe durch `new BigDecimal(String)`. Danach bestanden 9 von 10 eigenen und 26 von 29 unabhängigen Tests. Der Dienst verwarf weiterhin `1.230` und akzeptierte in der IBAN auch Tabulatoren. Diese Kopie wurde nicht als erfolgreiche Modellabgabe gewertet.

## Welche eingebauten Fehler fanden die Tests?

Wir bauten nacheinander 16 Fehler in eine gemeinsame Vergleichsversion ein. Ein Fehler galt als erkannt, wenn dadurch mindestens ein zuvor erfolgreicher Test scheiterte. Die unabhängigen Tests und Qwens überarbeitete Tests erkannten alle 16 Fehler.

Bei GPT-OSS scheiterten schon vor dem Einbau der Fehler drei Tests der ersten Fassung und ein Test der manuell reparierten Fassung. Diese Tests konnten keine zusätzlichen Treffer liefern. Die Ergebnisse von GPT-OSS sind daher nur eingeschränkt vergleichbar.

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

Für jede ausführbare Variante sendete Spring MockMvc zehn Gruppen mit je 16 zeitgleich gestarteten Anfragen. Jede Gruppe erhielt genau einmal HTTP 201 und fünfzehnmal HTTP 200 mit der Kennzeichnung als Wiederholung. Dies prüft die Spring-Verarbeitung im Anwendungsprozess. Der zusätzliche Versuch mit einer echten Tomcat-Netzwerkverbindung scheiterte beim Öffnen des Ports an der Sandbox. Offen bleibt, wie sich die Anwendung nach einem Neustart, auf mehreren Servern oder unter realer Last verhält.

Die Ausführung erfolgte mit javac und dem JUnit-Platform-Console-Launcher. Maven konnte in der Testumgebung die Plugins nicht auflösen. Das mitgelieferte Maven-Projekt verwendet dieselben geprüften Java-Quellen. Der Maven-Build selbst wurde nicht bestätigt. Die Modellaufrufe liefen über den bestehenden Qwen-Dienst und einen temporären GPT-OSS-Dienst. Diese Auswertung prüft Implementierung und Tests, keinen durchgängigen AGDF-Freigabeprozess.

## Technischer Anhang zum Archiv `STACKIT_SpringBoot_Tests.zip`

- projekt enthält die korrigierte Qwen-Lösung mit den unabhängigen Prüfungen. Mit JDK 21 und Maven im Ordner projekt den Befehl `mvn test` ausführen.
- benchmark enthält Aufgabenstellung, beide Originalabgaben, Feedback, Diagnosekopie, Referenz, Testquellen und Protokolle. Die Ordner oss und qwen bezeichnen den ersten Versuch, oss2 und qwen2 den zweiten Versuch.
- Die Ergebnisdateien unter benchmark/mut nennen je Mutation die neu fehlgeschlagenen Testmethoden. Zum Wiederholen in einem frischen Verzeichnis unter macOS oder Linux mit JDK 21, Python 3 und curl die folgenden Befehle im entpackten Ordner benchmark ausführen. Die Abhängigkeiten werden aus Maven Central heruntergeladen.

```bash
python3 fetch.py
bash test qwen2
python3 mutations.py hidden qwen2 oss diagnosis
```
