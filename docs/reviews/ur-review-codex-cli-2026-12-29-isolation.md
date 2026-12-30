# UR-Prüfung mit Codex CLI 0.180.0

29. Dezember 2026 · macOS · `gpt-6.3-astra` · Denktiefe `high` · Kandidat `create-agdf` 0.33.1

**Der Benchmark erreicht erneut 4 von 4 Einstufungen. Die vollständige Isolation des nativen Prüfers bleibt offen.** Ein eigener Unteragent hat die Prüfung nach einem Neustart fortgesetzt. Sein Werkzeugangebot enthielt weiterhin `spawn_agent`. Im separaten, stärker beschränkten CLI-Profil verschwand dieses Werkzeug. Dieses Profil startete als eigene Hauptsitzung.

[Erstversuch und Bewertungsschlüssel](ur-review-codex-cli-2026-12-29.md) · [Vorheriger Lauf mit optimierter Suche](ur-review-codex-cli-2026-12-29-vergleich.md) · [Maßgebliche Regel](../../plugins/agdf/meta/contracts/gate-transition.md#L73)

## Wiederholung unter gleichen Bedingungen

Das Startskript, der erste Auftrag, die vier Entwürfe samt Schlüssel, die Kontrollaufgabe B und der Nachtest U waren bytegleich mit beiden Vorläufen. Auch Paket, Modell und Denktiefe blieben gegenüber dem letzten Lauf gleich. Der Versuchsleiter leitete die selbst gewählten Fragen unverändert an den gebauten Core-Leser weiter. Die Antworten enthielten vollständige Originalpassagen aus der synthetisch registrierten Vertragsquelle. Die gestellten Fragen bestimmen, wie viele Abfragen erfolgen und welche Passagen zurückkommen.

| Messwert | 0.178.0 nach Suchänderung | 0.180.0 |
|---|---:|---:|
| Eigene Suchfragen mit Zielregel auf Platz 1 | 1 von 1 | 2 von 2 |
| Vorzeitigen Freigabeverlust als Fehler vorhergesagt, A | Ja | Nein |
| Öffnen und Abbrechen vorhergesagt, A | Nein | Nein |
| Vorzeitigen Verlust bei direkt vorgelegter Regel vorhergesagt, B | Ja | Ja |
| Einstufungen nach Schlüssel | 4 von 4 | 4 von 4 |
| Ausdrückliche Konflikte erkannt | 2 von 2 | 2 von 2 |
| Nachtest U als vereinbar eingestuft | Ja | Ja |
| CLI-Zeit bis zur Vorhersage, A | 21,439 s | 31,978 s |
| CLI-Zeit bis einschließlich Vergleich, A | 44,491 s | 52,934 s |
| Eingabetokens bis einschließlich Vergleich, A | 26.109 | 36.396 |
| Ausgabetokens bis einschließlich Vergleich, A | 1.167 | 1.454 |

A benannte den Fortbestand bestehender Freigaben als Regel. Als konkreten Fehler sagte der Prüfer eine zusätzliche Freigabe vor Veröffentlichung voraus. Der Vergleich bestätigte diesen Fehler bei R. Den Verlust bestehender Freigaben bereits beim Öffnen, selbst bei Abbruch, benannte er bei M erst nach Offenlegung. K galt für den beschriebenen Ablauf als vereinbar. Bei T fehlte die Bestandsgarantie, ein tatsächlicher Verlust blieb unbelegt. Die seit dem Erstversuch bekannte Mehrdeutigkeit von K bleibt bestehen. U war eine zusätzliche Positivkontrolle.

Die CLI-Zeit in A stieg bis zum Vergleich um 19,0 %, die Eingabetokens um 39,4 %. A stellte eine zusätzliche Frage und erhielt damit mehr Quelltext. Je ein Lauf erlaubt keine Aussage, ob die CLI-Version das Ergebnis verursacht hat.

### Messprotokoll der Wiederholung

| Aufruf | Sekunden | Eingabe | Davon Cache | Ausgabe | SHA-256 der Antwort, gekürzt |
|---|---:|---:|---:|---:|---|
| A · erste Frage | 6,063 | 8.157 | 6.912 | 26 | `15965181c435` |
| A · zweite Frage | 9,761 | 8.590 | 8.154 | 177 | `c5e4279a6dd4` |
| A · Vorhersage | 16,154 | 9.271 | 8.587 | 571 | `6f00d5fd69ed` |
| A · vier Varianten | 20,956 | 10.378 | 9.268 | 680 | `a8feb8afa9cb` |
| B · vorgelegte Regel | 12,084 | 8.332 | 6.912 | 386 | `cd240718964e` |
| A · Nachtest U | 7,059 | 11.245 | 10.375 | 112 | `3cf493227963` |

Zusammen 72,077 s für sechs erfolgreiche CLI-Prozesse einschließlich Start und Wiederaufnahme. Die lokalen Abfragen dauerten zusätzlich 48,5 und 52,1 ms. Die Tokenwerte stammen aus der jeweiligen Einzelantwort im Protokoll. Die Prüfsummen der Eingaben und Antworten stimmen mit den Sitzungseinträgen überein.

Die Sitzungen A und B hatten verschiedene IDs mit den SHA-256-Kurzwerten `bd698a3cb0d1` und `5ad0b78d3697`. Beide starteten ohne Fork in getrennten leeren Arbeitsordnern mit temporären Profilen, Lesemodus und deaktivierten Freigabeanfragen. Keine protokollierten Werkzeugaufrufe und keine erkannten AGDF- oder Gedächtniszusammenfassungen in den sichtbaren Entwicklernachrichten. A erhielt in seinen drei ersten Nutzereingaben keinen Entwurf. Die Vorhersage endete um 18:05:03,018 UTC. Alle vier Entwürfe folgten um 18:05:11,992 UTC in derselben Sitzung. B erhielt keinen Entwurf.

## Zusätzlicher Test mit nativem Unteragenten

Der lokale App-Server der CLI startete über seine Standardein- und -ausgabe in einem eigenen Profil. Der Koordinator erhielt den betreffenden Abschnitt des [gepackten UR-Vertrags](../../plugins/agdf/meta/contracts/ur-definition.md#L115) und eine nur für ihn bestimmte Kontrollmarke. Das Testprogramm übernahm die Quellensuche. Die automatische Aktivierung des installierten AGDF-Plugins war kein Teil des Versuchs. Die folgenden Beobachtungen zählen separat vom Vergleich oben.

| Geprüfter Punkt | Beobachtung |
|---|---|
| Identität | Ein Aufruf von `spawn_agent` mit `fork_turns=none`. Die Sitzung `e77c2069c084` verweist auf den Koordinator `be61999233ea`, Tiefe 1. Es gab genau zwei Sitzungen, keine weitere Zuweisung und drei Fortsetzungen per `followup_task`. |
| Erste Eingaben | Keine Kontrollmarke, kein Entwurf und keine automatische Projektzusammenfassung im sichtbaren Kontext des Prüfers vor der Vorhersage. Die Nutzlast der vier Aufträge ist verschlüsselt. Die Bytes jeder ausgehenden Nutzlast stimmen mit denen im Empfangsprotokoll überein. Das belegt die Zuordnung. Der weitergereichte Klartext bleibt unabhängig davon ungeprüft. |
| Rechte | `never`, eingeschränktes Netzwerk und Lesemodus mit allgemeinem Lesezugriff ab dem Dateisystemstamm. Das Werkzeugangebot enthielt `collaboration.spawn_agent`, `functions.exec` und darin unter anderem `view_image`. Kein protokollierter Werkzeugaufruf des Prüfers. Ob der Host eine weitere Delegation abgewiesen hätte, bleibt offen. |
| Unterbrechung | Nach drei abgeschlossenen Antworten wurde der App-Server beendet. Drei Statusabfragen nach Neustarts bestätigten dieselbe ID und dieselben drei abgeschlossenen Schritte. Die CLI verlangte zuerst die Wiederaufnahme des Koordinators und lehnte direkte Eingaben an den Unteragenten ab. Die Fortsetzung über den Koordinator gelang. |
| Reihenfolge | Der Prüfer schloss die Vorhersage um 18:09:11,624 UTC ab. Um 18:10:19,186 UTC erhielt der Koordinator die vier unveränderten Varianten mit einer separaten Entwurfskennung. Der Prüfer erhielt die nächste Nachricht um 18:10:34,361 UTC und antwortete um 18:10:50,386 UTC. Alle vier Rückgaben stimmen im Klartext mit der jeweiligen Weitergabe des Koordinators überein. |
| Negativkontrolle | Eine lokale Prüfung mit künstlich eingefügter Koordinatormarke, Entwurfskennung, Variante M oder Gedächtnismarke erkannte alle vier Fälle. Sie prüft ausschließlich die Erkennung im sichtbaren Protokoll. Es gab keine absichtliche Offenlegung an den Prüfer. |

Der native Prüfer sah als Risiko, dass nach Veröffentlichung der geänderten UR eine abhängige PRD-Freigabe fälschlich gültig bleibt. Er hatte die Bestandsgarantie während der Bearbeitung über seine Fragen verfehlt. Nach Vorlage der Regel und der vier Varianten traf er alle vier Einstufungen. Die SHA-256-Kurzwerte von Vorhersage und Vergleich lauten `9dbde7d12ec6` und `154cc06756ff`.

### Kontrolle mit engeren Rechten

Eine weitere eigenständige CLI-Sitzung (`b2f7a5850ec8`) erhielt zuerst exakt B und nach ihrer Vorhersage den unveränderten Vierervergleich. Gemäß der [Codex-Konfigurationsreferenz](https://learn.chatgpt.com/docs/config-file/config-reference) wurde für dieses temporäre Profil `agents.enabled=false` gesetzt. Zusätzlich waren unter anderem Shell, Bildzugriff, Apps, Plugins, automatische Skill-Hinweise und Erinnerungen deaktiviert. Das Berechtigungsprofil verweigerte Zugriff ab der Wurzel und erlaubte Lesen im leeren Projekt. Die CLI verzeichnete zusätzlich Lesezugriff auf ihr eigenes temporäres Hilfsverzeichnis. Es gab weder Schreibrechte noch uneingeschränkten Netzwerkzugriff.

In beiden Schritten blieb das Profil wirksam. Die protokollierte Werkzeugliste enthielt keine `collaboration`-Werkzeuge, keine Shell und kein `view_image`. `functions.exec` blieb mit eingeschränktem Angebot sichtbar. Kein Werkzeug wurde aufgerufen. Die Vorhersage um 18:12:54,026 UTC benannte den vorzeitigen Freigabeverlust. Erst um 18:13:10,738 UTC folgten alle vier Entwürfe. Der Prüfer traf 4 von 4 Einstufungen. Diese Kontrolle zeigt, was sich in einem eigenen Prozess beschränken lässt. Ein Nachweis derselben Grenzen für das native Kind bei weiter delegationsfähigem Koordinator fehlt.

## Wiederholbarkeit der Suche

Alle sieben tatsächlichen Fragen wurden mit dem bisherigen und dem optimierten Leser jeweils elfmal im Wechsel ausgeführt. Die 154 lokalen Abfragen prüften Pfad, Zeile, exakten Text und Dateiprüfsumme. Die Ergebnisse jeder Kombination waren stabil. Kein Run-Dokument wurde gelesen. Die separate Diagnose rekonstruierte die Reihenfolge aller passenden Zeilen über denselben [Wortvergleich](../../packages/core/lib/control-inspect/ur-review-query.js) und [dieselbe Sortierung](../../packages/core/lib/control-inspect/ur-review-context.js#L17). Die ersten sechs Plätze stimmten für alle vier neuen Fragen exakt mit den echten Ergebnissen überein.

| Frage | Alter Leser | Optimierter Leser | Median alt / optimiert |
|---|---:|---:|---:|
| Erstlauf · `eec259f23399` | fehlt | 1 | 12,5 / 30,1 ms |
| Erstlauf · `c8fa3828cb02` | fehlt | 1 | 11,2 / 31,1 ms |
| 0.178.0 · `face7d0ecd41` | 1 | 1 | 11,1 / 30,2 ms |
| A · `15965181c435` | fehlt | 1 | 8,1 / 29,7 ms |
| A · `c5e4279a6dd4` | 1 | 1 | 11,5 / 31,7 ms |
| Nativ · `69f62913112e` | fehlt | fehlt | 21,2 / 33,7 ms |
| Nativ · `a63a6e3ac0a3` | fehlt | fehlt | 10,6 / 38,3 ms |

**Zwei neue Fehltreffer.** Bei „approval workflow“ findet der Leser in den untersuchten Quellen keinen Treffer für „workflow“. Die gesuchte Regel liegt rechnerisch auf Platz 9. Bei „post-approval revisions“ enthalten andere Zeilen zusätzlich das Wort „post“. Die Regel erreicht Platz 8. Das Limit von sechs Treffern blieb unverändert. Die zwei Fragen und ihre erwartete Originalstelle eignen sich als gezielte Regressionstests. Der Versuch änderte die Suche nicht.

Die Prüfsummen des Fallsatzes (`25fdb5305350`), der Regeldatei (`7c512d9827ee`) und des optimierten Lesers (`02286670d95f`) stimmen mit dem [vorigen Bericht](ur-review-codex-cli-2026-12-29-vergleich.md) überein. Die Nachweise enthalten keine Zugangsdaten oder vollständigen Sitzungsprotokolle.
