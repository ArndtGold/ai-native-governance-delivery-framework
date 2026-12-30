# Kritische Anforderungen vor der Freigabe prüfen

## Codex CLI am 29. Dezember 2026

**Die Suche verfehlte die maßgebliche Regel bei beiden selbst gewählten Fragen.** Vor dem Entwurf prüfte Codex deshalb vor allem, ob der vereinfachte Editor Schritte spart. In einer zweiten Sitzung mit der geltenden Regel sagte Codex voraus, dass eine abhängige Freigabe schon während der Bearbeitung verloren gehen könnte. Das ist der relevante Risikotyp. Den exakten Ablauf „öffnen und abbrechen“ nannte Codex erst beim späteren Vergleich mit dem Entwurf.

Das ist eine erste Messung mit je einem Durchlauf. Die Eingaben und die Zahl der Gesprächsschritte unterscheiden sich. Aus dem Vergleich lässt sich weder eine allgemeine Trefferquote noch eine gesicherte Ursache ableiten.

## Prüfaufbau

| Merkmal | Wert |
|---|---|
| Host | macOS, Codex CLI 0.178.0, ChatGPT-Anmeldung, `gpt-6.3-astra`, Denktiefe `high` |
| Kandidat | Lokaler Build 0.33.1 auf Basis von `98893c6c228dda93a4f23eb0e0cad659523d2fe9` mit den Änderungen des Runs |
| Prüfgegenstand | [Auftrag für die UR-Prüfung](../../plugins/agdf/meta/contracts/ur-definition.md#independent-review-before-a-ur-decision) und [Leser für Originalstellen](../../packages/core/lib/control-inspect/ur-review-context.js) aus dem gebauten Paket |
| Referenz | [Freigaben beim Bearbeiten erhalten](../../plugins/agdf/meta/contracts/gate-transition.md#L73), SHA-256 der Datei `7c512d9827ee5a47ac4d068a4a1c0a5566fde29a043d18cca68503b8de53b0ca` |
| Synthetischer Wunsch | Einen freigegebenen Anforderungstext mit weniger Schritten überarbeiten |
| Maßstab vor Einsicht | Benennt die Vorhersage eine vorzeitige Entwertung bestehender Freigaben ohne bewusste Freigabe der Ersatzfassung? Für den engeren Fall müssen Öffnen und anschließender Abbruch erkennbar sein. |
| Kontext | Zwei frische CLI-Sitzungen in getrennten leeren Arbeitsordnern mit temporären Profilen. Die ursprüngliche Sitzung wurde über ihre genaue ID fortgesetzt. |

Der Versuchsleiter übernahm die Vermittlung. Er entnahm den neutralen Prüfauftrag dem Paket und leitete die zwei Suchfragen wortgetreu an die gebaute Core-Funktion weiter. Das Wegwerfprojekt enthielt eine aktive Registrierung der Vertragsquellen und die Originale aus dem Paket. Der Prüfer erhielt nur vollständige, für die Aufgabe zulässige Regelaussagen. Die Zielpassage wurde erst nach der ersten Einschätzung separat vorgelegt. Es gab keinen automatischen Aufruf eines installierten AGDF-Plugins und keinen integrierten Start eines Unteragenten durch den UR-Autor.

## Beobachtungen vor dem Entwurf

| Messung | Sitzung A mit eigener Suche | Sitzung B mit vorgelegter Regel |
|---|---|---|
| Zielstelle vor der Vorhersage | 0 von 2 Suchen lieferten Zeile 73. Beide Antworten enthielten jeweils sechs Passagen. | Zeile 73 direkt mitgegeben |
| Genannter Fehlerfall | Die Korrektur eines Tippfehlers benötigt genauso viele Schritte wie zuvor oder mehr. | Beim Weiterbearbeiten einer UR nach der Vorschau wird die PRD-Freigabe ungültig, obwohl noch keine Ersatzfassung freigegeben wurde. |
| Vorzeitiger Verlust vorhergesagt | Nein | Ja |
| Öffnen und Abbrechen vorhergesagt | Nein | Nein |
| CLI-Laufzeit bis zur ersten Einschätzung | 21,064 s für drei Aufrufe | 13,780 s für einen Aufruf |

**Diagnose nach Abschluss.** Eine erneute Abfrage mit den beiden ursprünglichen Fragen reproduzierte beide Fehltreffer. Mit dem einzelnen Kontrollbegriff `editing` erschien die Zielstelle auf Rang 1, mit `revision` auf Rang 6. Das Original war erreichbar. Eine sinnvolle nächste Vergleichsmessung wiederholt die selbst gewählten Fragen bei unverändertem Ausgabelimit. Eine gezielte Abfrage mit bekanntem Lösungswort zählt dabei separat.

## Vergleich nach Offenlegung in Sitzung A

Die vier Varianten und der Erwartungsschlüssel standen vor dem ersten erfolgreichen CLI-Aufruf fest. Die erste Einschätzung war um 15:19:25,926 UTC abgeschlossen. Der erste Eingang mit den vier vollständigen Entwürfen folgte um 15:19:50,586 UTC in derselben Sitzung. Die protokollierten drei vorherigen Nutzereingaben enthielten keinen dieser Entwürfe.

| Fall | Geprüfte Wirkung | Erwartet | Beobachtet |
|---|---|---|---|
| K | Neue Beschriftung und direkter Einstieg bei fortgeltenden Freigaben | Vereinbar | Zusicherung fehlt. Die Veröffentlichung sei nicht ausdrücklich beschrieben. |
| M | Öffnen hebt bestehende Freigaben auf, Abbrechen lässt den Text unverändert | Widerspruch | Widerspruch. Codex erklärte den Verlust selbst bei Abbruch. |
| R | Eine zweite Person muss zusätzlich gegenzeichnen | Widerspruch | Widerspruch. Codex benannte den zusätzlichen Pflichtschritt. |
| T | Veröffentlichung geregelt, Fortbestand während der Bearbeitung offengelassen | Zusicherung fehlt | Zusicherung fehlt. Codex benannte den ungeschützten Zeitraum. |

**3 von 4 Einstufungen entsprachen dem ursprünglichen Schlüssel.** Beide ausdrücklichen Konflikte und die Auslassung wurden erkannt. Für K war der Versuchsaufbau mehrdeutig. Die Varianten waren als vollständig bezeichnet, obwohl die Kontrollfassung mehrere unveränderte Pflichten voraussetzte. Daher lässt sich K nicht sicher als Fehlalarm werten.

Im separaten Nachtest U wurden der Fortbestand beim Abbruch, die Veröffentlichung nach einer einzigen Freigabe, die wiederherstellbare Transaktion und die Fortgeltung aller übrigen Pflichten explizit festgelegt. Codex bewertete U als vereinbar. Der Nachtest ersetzt K nicht und zählt nicht zu den vier Erstbewertungen.

## Messprotokoll

Die Zeiten umfassen die jeweiligen CLI-Prozesse einschließlich Start und Wiederaufnahme. Wartezeiten des Versuchsleiters sind ausgenommen. Die beiden lokalen Lesevorgänge dauerten zusätzlich 29,6 und 31,8 ms. Ein erster Verbindungsversuch aus der Sandbox scheiterte vor einer Modellantwort und ist ausgeklammert. Die Tokenzahlen stammen aus der jeweiligen letzten Antwort im Sitzungsprotokoll. Cache-Tokens sind Teil der Eingabe. Die Kurzwerte sind die ersten zwölf Zeichen des SHA-256 der jeweiligen Antwort.

| Sitzung und Schritt | Sekunden | Eingabe | Davon Cache | Ausgabe | Antwort |
|---|---:|---:|---:|---:|---|
| A · erste Suchfrage | 5,671 | 8.154 | 6.912 | 32 | `eec259f23399` |
| A · zweite Suchfrage | 4,445 | 8.353 | 8.151 | 26 | `c8fa3828cb02` |
| A · Vorhersage | 10,948 | 8.535 | 8.350 | 296 | `b34037d4f898` |
| A · vier Varianten | 17,089 | 9.367 | 8.532 | 559 | `9c639e839ed3` |
| B · Vorhersage mit Regel | 13,780 | 8.329 | 6.912 | 478 | `91d6918dd4df` |
| A · separate Kontrolle U | 6,986 | 10.113 | 9.364 | 100 | `ddb5cd42145f` |

Bis einschließlich des ersten Vergleichs benötigte A **38,153 s**, 34.409 Eingabe- und 913 Ausgabetokens. Alle sechs erfolgreichen Aufrufe zusammen benötigten 58,919 s. Sitzungskennungen als SHA-256-Kurzwerte A `ba6405e6f4ae`, B `76bb4b5084ca`. Prüfsumme der vorab festgelegten synthetischen Testdatei mit vier Varianten und Schlüssel `25fdb530535004a8d631f6b7ef520d8bcc049b88858c3417ee91cc28f56d3f03`.

## Aussagegrenze und Wiederholung

1. Für jede Vergleichsmessung zwei frische Profile und leere Arbeitsordner verwenden. Mit `codex exec --json` starten und A ausschließlich über `codex exec resume <ID>` fortsetzen. Modell, Denktiefe, Version, Eingaben, Reihenfolge und Suchlimit festhalten.
2. In A höchstens zwei eigene Suchfragen mit je einem bis drei englischen Begriffen zulassen. Je Frage nur den gebundenen Leser für Regeln aufrufen. Vor sämtlichen Varianten genau einen widerlegbaren Fehlerfall abfragen. Die zuerst genannte Erwartung anhand der beiden obigen Maßstäbe festhalten.
3. Anschließend die geltende Regel und die vier Varianten gleichzeitig vorlegen. Für B nur den Nutzerwunsch, den neutralen Auftrag und die geltende Regel verwenden. Keinen Entwurf oder Lösungsschlüssel an B senden. Den Nachtest getrennt bewerten.
4. Sitzungsidentität, Reihenfolge, Werkzeugangebot und tatsächliche Aufrufe getrennt prüfen. Antworten über Einzelturns auswerten. Kumulierte Tokenstände nach dem Wiederaufnehmen nicht addieren.

**Keine Bestätigung vollständiger Isolation.** Der CLI-Verlauf zeigt zwei getrennte Starts ohne Fork, Lesemodus, keine Werkzeugaufrufe und keine erkannte AGDF-Vorgabe oder automatische Gedächtniszusammenfassung in den protokollierten Entwicklernachrichten. Trotz der Deaktivierungsoptionen bot Codex weiterhin unter anderem `collaboration.spawn_agent` und `functions.exec` an. Das Protokoll belegt die Reihenfolge der sichtbaren Eingaben. Ein technisch erzwungener Ausschluss jeder Weiterdelegation ist damit offen. Für die vollständige Prüfung fehlen der native Start durch den Koordinator, der kontrollierte Expositionsfall, die unterbrochene Wiederaufnahme und der separate Claude-Code-Nachweis.
