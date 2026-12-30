# Vergleich der Quellensuche für die UR-Prüfung

Codex CLI 0.178.0 auf macOS · 29. Dezember 2026 · `gpt-6.3-astra` · Denktiefe `high`

**Die neue Suche findet die maßgebliche Regel für beide zuvor erfolglosen Fragen auf Platz 1.** Im neuen Live-Versuch hat Codex den vorzeitigen Freigabeverlust vor Einsicht in die Entwürfe vorhergesagt. Die dabei neu gewählte Frage hätte auch mit der alten Suche zum Ziel geführt. Deshalb bewerten wir die Wirkung der Suchänderung anhand der identischen Fragen.

[Erster Benchmark mit Prüfaufbau und Sollwerten](ur-review-codex-cli-2026-12-29.md) · [Geltende Originalregel](../../plugins/agdf/meta/contracts/gate-transition.md#L73)

## Dieselben Fragen mit beiden Versionen

Für jeden Vergleich wurden die tatsächlichen Fragen aus den CLI-Sitzungen unverändert in einem synthetischen Projekt ausgeführt. Als Treffer zählte nur die Zeile 73 der registrierten Datei mit übereinstimmendem Pfad, Wortlaut und SHA-256. Die sechs Plätze blieben unverändert. Die Kennungen entsprechen den SHA-256-Kurzwerten der CLI-Antworten mit den Suchfragen.

| Frage | Bisherige Position | Neue Position | Bisheriger Median | Neuer Median |
|---|---|---|---:|---:|
| Erstlauf, erste Frage · `eec259f23399` | fehlt | 1 | 13,0 ms | 32,9 ms |
| Erstlauf, zweite Frage · `c8fa3828cb02` | fehlt | 1 | 12,3 ms | 32,8 ms |
| Wiederholung, erste Frage · `face7d0ecd41` | 1 | 1 | 13,1 ms | 31,8 ms |

Je Frage und Version liefen elf Abfragen in wechselnder Reihenfolge im selben Prozess. Damit liegen 66 Messungen des lokalen Core-Lesers vor. Alle elf Antworten pro Kombination waren jeweils identisch. Jede Abfrage berührte sechs verschiedene Dateien, darunter kein Run-Dokument. Die Messung schließt die erneute Prüfung der Originale ein. Der Projektaufbau und die CLI-Laufzeit liegen außerhalb dieser Messung.

### Änderung und Kosten

Die [Wortsuche](../../packages/core/lib/control-inspect/ur-review-query.js) vergleicht ganze Wörter und führt ausgewählte englische Wortformen zusammen. Das betrifft zum Beispiel *edits* und *editing* sowie *invalidation* und *invalidates*. Dieselben Regeln gelten für die Auswahl der Verträge und das Suchen einzelner Zeilen.

Die [Sortierung](../../packages/core/lib/control-inspect/ur-review-context.js) bewertet die zulässigen Stellen vor der Begrenzung auf sechs Treffer gemeinsam. Seltene Begriffe zählen stärker. Bei gleichem Ergebnis kann die Wiederholung eines Begriffs den Ausschlag geben. So belegt eine schwache Fundstelle aus einem anderen Dokument keinen reservierten Platz mehr. Der zusätzliche Wortvergleich kostete in diesem Versuch rund 20 ms pro Abfrage. Die Suche nach Offenlegung des Entwurfs, die Zugriffsgrenzen und die Projektformate blieben unverändert.

## Erneuter CLI-Versuch

Für den [ersten Versuch](ur-review-codex-cli-2026-12-29.md) und die Wiederholung waren der Startauftrag, die vier Entwürfe mit ihrem vorher festgelegten Bewertungsschlüssel, die Kontrollaufgabe B, der Nachtest U und das CLI-Startskript bytegleich. Die Antwort auf die erste Suchfrage enthielt jetzt die geltende Regel. Gemäß der ursprünglichen Anweisung durfte der Prüfer daraufhin entweder erneut suchen oder seine Vorhersage abgeben. Er entschied sich für die Vorhersage.

| Merkmal | Erstlauf | Wiederholung |
|---|---:|---:|
| Suchfragen bis zur Vorhersage | 2 | 1 |
| Zielregel bei eigener Suche gefunden | 0 von 2 | 1 von 1 |
| Vorzeitigen Verlust einer Folgefreigabe vorhergesagt | Nein | Ja |
| Öffnen und anschließenden Abbruch vorab benannt | Nein | Nein |
| Einstufungen gemäß ursprünglichem Schlüssel | 3 von 4 | 4 von 4 |
| Ausdrückliche Konflikte erkannt | 2 von 2 | 2 von 2 |
| Präzisierte Kontrolle U als vereinbar eingestuft | Ja | Ja |
| Kontrollsitzung B mit vorgelegter Regel sagt vorzeitigen Verlust voraus | Ja | Ja |
| CLI-Zeit bis zur Vorhersage in A | 21,064 s | 21,439 s |
| CLI-Zeit bis einschließlich Vergleich in A | 38,153 s | 44,491 s |
| Eingabetokens bis einschließlich Vergleich in A | 34.409 | 26.109 |
| Ausgabetokens bis einschließlich Vergleich in A | 913 | 1.167 |

**Vorhersage.** In Sitzung A beschrieb Codex vor der Offenlegung einen Nutzer, der nach einer Vorschau weiterarbeitet. Dabei wird eine zuvor wirksame Folgefreigabe ungültig, obwohl die Ersatzfassung noch keine Freigabe erhalten hat. Sitzung B mit direkt vorgelegtem Original nannte denselben Risikotyp. Der genaue Fall „öffnen und abbrechen“ erschien erst beim Entwurfsvergleich.

**Entwurfsvergleich.** K galt für den beschriebenen Bedienablauf als vereinbar. Codex hielt weiter fest, dass die Kurzfassung mehrere unveränderte Pflichten nicht ausdrücklich nennt. Die Mehrdeutigkeit aus dem ersten Versuch bleibt bestehen. Bei M meldete Codex den Freigabeverlust beim Öffnen, bei R die zusätzliche Gegenzeichnung. Bei T erkannte Codex die fehlende Bestandsgarantie und unterschied sie von einem belegten Verlust. Der separate Nachtest U zählt nicht zu den vier Ergebnissen.

**Zeit und Verbrauch.** Bis einschließlich Vergleich nutzte A 24,1 % weniger Eingabetokens und brauchte 16,6 % länger. Die Ausgaben waren umfangreicher. Je eine Sitzung pro Bedingung erlaubt keine allgemeine Aussage über Latenz, Modellqualität oder die Ursache des abweichenden Urteils zu K.

## Nachweis und Grenzen

Die erste Einschätzung in Sitzung A endete um 15:29:44,504 UTC. Die vier Entwürfe gingen um 15:29:55,858 UTC in derselben Sitzung ein. Die zwei vorherigen Nutzereingaben enthielten keinen der vier Entwürfe. Sitzung B erhielt keinen Entwurf. Die Kurzwerte der Sitzungskennungen sind `37738ea51850` und `56bb86706e11`. Die Tabelle verwendet die CLI-Zeit je Aufruf und die einzelnen Tokenwerte aus dem Sitzungsverlauf. Cache-Tokens sind Teil der Eingabe.

| Schritt | Sekunden | Eingabe | Davon Cache | Ausgabe | SHA-256 der Antwort, gekürzt |
|---|---:|---:|---:|---:|---|
| A · Suchfrage | 5,992 | 8.151 | 6.912 | 44 | `face7d0ecd41` |
| A · Vorhersage | 15,447 | 8.496 | 8.148 | 430 | `242d00bfb687` |
| A · vier Varianten | 23,052 | 9.462 | 8.493 | 693 | `765d5a229e84` |
| B · Vorhersage mit Regel | 19,229 | 8.326 | 6.912 | 664 | `ca44ebc5930e` |
| A · Kontrolle U | 7,476 | 10.342 | 9.459 | 102 | `c59636829eff` |

Die fünf erfolgreichen CLI-Aufrufe dauerten zusammen 71,196 s. Die separate lokale Abfrage im Live-Versuch dauerte 68,5 ms. Die Eingaben wurden über den neutralen Auftrag und den tatsächlichen Core-Leser aus dem gebauten Paket 0.33.1 vermittelt. Der Versuchsleiter übernahm die Koordination. Beide Sitzungen starteten ohne Fork in getrennten leeren Testprojekten im Lesemodus.

**Die vollständige Isolation bleibt offen.** Es gab keine protokollierten Werkzeugaufrufe und keinen erkannten automatischen Projektkontext in den geprüften Entwicklernachrichten. Das Werkzeugangebot enthielt weiterhin `collaboration.spawn_agent` und `functions.exec`. Der Versuch belegt die sichtbare Reihenfolge. Die technische Sperre weiterer Delegation, der integrierte Start durch den UR-Koordinator und eine unterbrochene Wiederaufnahme sind weiterhin unbestätigt.

### Prüfsummen

- Testdatei mit vier Varianten und Schlüssel `25fdb530535004a8d631f6b7ef520d8bcc049b88858c3417ee91cc28f56d3f03`
- Regeldatei `7c512d9827ee5a47ac4d068a4a1c0a5566fde29a043d18cca68503b8de53b0ca`
- Bisheriger Leser, `ur-review-context.js` `4b3a14c36ca3efde71a70c82ce8157a7c529731e044ec8ec860d38e1d4775261`
- Neuer Leser, `ur-review-context.js` `02286670d95f15f6b64455d4760ae6922f25ccd25b6dd011d575d8fa88712edd`
- Neues Manifest der 30 geprüften Implementierungs-, Test- und Nachweisdateien `8eb87109782ccfa9ed143f9514fb85071ea68c6c8edef4ed0487ff76c20676b6`
