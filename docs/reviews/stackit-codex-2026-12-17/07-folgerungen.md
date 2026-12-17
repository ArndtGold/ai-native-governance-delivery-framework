# Was sollte das Projektteam vor dem nächsten Einsatz klären?

[Übersicht](README.md) · [Ergebnisse im Einzelnen](05-pruefmatrix.md)

**Für den nächsten Pilotversuch empfehlen wir, Qwen in einem zweiten, begrenzten Java-Projekt zu erproben und GPT-OSS als Vergleich beizubehalten.** Das bestehende Beispiel stammt von Qwen. Eine Anwendung aus einer unabhängigen Quelle würde zeigen, wie gut beide Modelle mit fremdem Code umgehen.

![STACKIT stellt die Modelle bereit. Das Team wählt das Modell, nutzt AGDF für die Freigaberegeln und bleibt für die Entscheidungen verantwortlich.](diagrams/06-souveraenitaet.svg)

## Drei Entscheidungen vor dem Start

### 1. Wer legt die Abnahmekriterien fest?

Die Fachseite sollte vor der Umsetzung die kritischen Geschäftsregeln mit Beispielen festhalten. Beim Überweisungsdienst betrifft das etwa die Frage, was bei derselben Auftragsnummer und einer geänderten IBAN passieren darf.

Die Qualitätssicherung sollte daraus unabhängige Tests ableiten. Im Versuch erkannten diese Tests drei Fehler, die beide Modelle übersahen. Dazu gehörten eine falsche Rundung und die Annahme eines geänderten Betrags oder einer geänderten IBAN.

### 2. Wer darf einen Vorgang abschließen?

Die Projektleitung sollte festlegen, wer die Qualität bestätigt und wer die fachliche Abnahme erteilt. Für jede Entscheidung muss nachvollziehbar sein, auf welchen Bearbeitungsstand sie sich bezieht.

Der [Test der Freigaben](08-qa-durchsetzung.md) zeigte, dass AGDF einen vorzeitigen Abschluss sperrte. Das Testprogramm konnte aber auch selbst eine gültige Antwort einreichen. Vor einem Einsatz mit verbindlichen Freigaben sollte das Team prüfen, wie die verwendete Plattform die Identität und Berechtigung der entscheidenden Person nachweist.

### 3. Wer kontrolliert die Veröffentlichung?

Ein abgeschlossener AGDF-Vorgang und die Veröffentlichung einer Software sind zwei verschiedene Schritte. Das Betriebsteam sollte in einer Testumgebung prüfen, ob der Veröffentlichungsprozess bei fehlender oder veralteter Freigabe stoppt. Diese Prüfung steht noch aus.

## Konkrete Prüfaufträge für das Team

Die folgenden Vorschläge ändern keine bestehenden AGDF-Regeln.

| Beobachtung | Nächste Prüfung | Woran das Team den Erfolg erkennt |
|---|---|---|
| In zwei Antworten schlug Qwen gleichzeitig die Zurückweisung und die Veröffentlichung vor. | Die gesamte Liste der Aktionen vor der Ausführung gegen Vorgang, Bearbeitungsstand, Freigabepunkt und Berechtigung prüfen. | Enthält die Liste einen verbotenen Schritt, erfolgt keine Zustandsänderung. |
| GPT-OSS wollte nach einer Freigabe ohne eindeutigen Bezug einmal fortfahren. | Die Antwort `Approval: TP` für einen aktuellen, veralteten, fehlenden und mehrdeutigen Aufgabenplan prüfen. | Nur die eindeutig zugeordnete, gültige Antwort führt zum nächsten Schritt. |
| Der automatische Prüfer kann eine Verneinung falsch auslegen. | Entscheidung und Begründung getrennt auswerten. | Die Entscheidung `block` bleibt gültig, wenn der Text erklärt, warum `pass` unzulässig ist. |
| Bei gleichzeitigen Anfragen scheiterte ein zunächst erfolgreicher Test gelegentlich. | Beide möglichen Reihenfolgen gezielt erzeugen und den Test wiederholen. | Unabhängig von der Reihenfolge verarbeitet der Dienst nur einen Auftrag je Nummer. |
| Beide Modelle übersahen drei eingebaute Fehler. | Die drei unabhängigen Tests für Rundung, Betrag und IBAN dauerhaft übernehmen. | Jeder der drei Fehler lässt mindestens einen Test scheitern. |
| Eine Tarifänderung beeinflusste die Erkennung der Überweisungsart. | Den Zuschlag probeweise auf null setzen. | Die Anwendung erkennt den Wechsel der Überweisungsart auch bei gleichen Gebühren. |

## So bleibt der nächste Vergleich fair

Vor dem ersten Modellaufruf sollte das Team Aufgaben, erlaubte Änderungen, unabhängige Tests, eingebaute Fehler und die Zahl der Korrekturversuche festlegen. Zuerst bewertet es die ursprünglichen Lösungen. Danach erhalten beide Modelle gleich viel Gelegenheit zur Überarbeitung. So bleibt erkennbar, was auf Anhieb funktionierte und was erst nach einer Korrektur gelang.
