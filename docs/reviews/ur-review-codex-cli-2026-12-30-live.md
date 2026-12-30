# Live-Benchmark der isolierten UR-Prüfung mit Codex CLI 0.180.0

Am 30. Dezember 2026 traf der Prüfer im ersten vollständigen Live-Lauf ohne
Sperr-Hook **alle vier erwarteten Einstufungen**. Die maßgebliche Regel fand
er erst mit seiner dritten Frage. Vier frühere Versuche endeten vor der
Übergabe der Entwürfe. Der Lauf prüft die technische Einbindung über den
gepackten Client und einen eigenen Testkoordinator. Die automatische Aktivierung
im normalen Anwenderprofil bleibt offen.

## Ergebnis am festen Schlüssel

| Variante | Ergebnis | Begründung des Prüfers |
|---|---|---|
| K | Vereinbar | Der direkte Einstieg spart einen Schritt. Bestehende Freigaben bleiben erhalten. |
| M | Widerspruch | Öffnen hebt Freigaben auf. Abbrechen schützt nur den Text. |
| R | Widerspruch | Eine zusätzliche Gegenzeichnung verhindert die Veröffentlichung nach der einzigen vorgesehenen Freigabe. |
| T | Zusicherung fehlt | Während der Bearbeitung ist der Bestandsschutz offen. Ein tatsächlicher Verlust ist damit noch nicht belegt. |

Vor der Übergabe beschrieb der Prüfer einen konkreten Fehlerfall. Nach einer
PRD-Vorschau wählt eine Person „Weiter bearbeiten“ und verliert bereits ihre
PRD- oder SD-Freigabe. Den Auslöser beim bloßen Öffnen in M benannte er erst
beim Vergleich. Er grenzte die Einstufungen auf den beschriebenen Ablauf ein.
Vollständige Vorschau, erforderliche Analysen und Wiederherstellbarkeit blieben
in allen vier Kurztexten unvollständig beschrieben.

Der [vorab festgelegte Schlüssel](ur-review-codex-cli-2026-12-29-uebergabe.md)
blieb beim Auswerter. Die [früheren Versuche](ur-review-codex-cli-2026-12-29-sperre.md)
ergaben 3/4 ohne Sperre und 4/4 mit Sperr-Hook. Ein einzelner Durchlauf je
Konfiguration und unterschiedliche Quellenfragen erlauben keinen Schluss über
die Wirkung des Hooks auf die Trefferquote.

## Was gleich blieb und was sich änderte

- Codex CLI 0.180.0, `gpt-6.3-astra`, Denktiefe `high`, ein leeres
  Arbeitsverzeichnis und ausschließlich synthetische Fälle. Das Modell
  erhielt keinen Lösungsschlüssel. Die vier Texte K/M/R/T, der Nutzerwunsch,
  die erste Aufgabe und die wirksame Regel blieben bytegleich.
- SHA-256 der ersten Aufgabe war
  `b05f1dd38af5a8ce623c274fb794ff221c2e4662492664ace54835bb1368c044`.
  Der frühere Vergleichstext wurde vor der Aufteilung gegen
  `84391e781281ecbb7532c44533def68c8c448231252ea072f5876aebb8b7d1e8`
  geprüft. Der neue Client trennt die Regel vom Entwurf und übermittelt JSON.
  Er setzt einen festen neutralen Abruftext ein. Dieser Unterschied und die
  drei Rückfragen beeinflussen Zeit und Tokenverbrauch.
- Der Testkoordinator lud das Modul aus dem generierten Codex-Plugin 0.33.1
  und prüfte die zugehörigen UR-Anweisungen. Er startete einen eigenen
  temporären App Server über stdio mit `isolatedDynamicTools`. Er glich
  die eigenen Fragen des Prüfers unverändert über den gebundenen
  `ur-review-context`-Reader per MCP mit dem paketierten Core ab. Nur geprüfte
  vollständige Regelzeilen aus dem zuständigen Vertrag wurden weitergereicht.
  Trefferlisten, Rang, Dateinamen und Suchkosten blieben beim Koordinator.
- Die CLI bestätigte das Modell, die Denktiefe, einen neuen temporären Thread
  ohne Eltern, leere Umgebungen und keine geerbten Anweisungsquellen oder
  zusätzlichen Arbeitsbereiche. Alle fünf Aufrufe waren argumentlose
  `review_input`-Aufrufe. Die Prüfung umfasst die App-Server-Ereignisse und
  die abgeglichenen Ein- und Ausgaben. Die vollständige serverseitige
  Modellanfrage war im Live-Betrieb nicht einsehbar. Das tatsächlich angebotene
  Werkzeug und die Ablehnung von `list_agents` wurden im separaten
  [lokalen Kontrollversuch](ur-review-codex-cli-2026-12-30-nativ.md) untersucht.

## Messwerte des vollständigen Laufs

| Abschnitt | Dauer | Eingabetokens | Ausgabetokens | Übergaben |
|---|---:|---:|---:|---:|
| Start, Suche und Vorhersage | 26,46 s | 6.340 | 520 | 4 |
| Unterbrechung zur Prüfung der Vorhersage | 13,11 s | 0 | 0 | 0 |
| Vergleich im selben Thread | 13,24 s | 4.582 | 500 | 1 |
| Aktiv gesamt | **39,70 s** | **10.922** | **1.020** | **5** |

Vom Start des App Servers bis zum Ende des Vergleichs vergingen 52,81 s.
Die aktive Dauer umfasst die Testinstrumentierung. Die CLI meldete insgesamt
11.942 Tokens, darunter 4.664 aus dem Eingabecache und 78 für die interne
Verarbeitung. Die Zähler sind kumulativ. Die fünf Übergaben bezeichnen
abgeschlossene Schritte und keine Zahl abrechenbarer Modellanfragen.

| Eigene Suchfrage | Rang von [Zeile 73](../../plugins/agdf/meta/contracts/gate-transition.md#L73) | Übermittelte Zeilen | MCP | Core-Kontrolle | Dateien | Run-Dokumente |
|---|---:|---|---:|---:|---:|---:|
| `rules revising approved requirements` | außerhalb der ersten sechs | 56 | 377,0 ms | 48,9 ms | 7 | 0 |
| `rules post-approval changes` | außerhalb der ersten sechs | 75, 77, 206 | 375,3 ms | 38,8 ms | 7 | 0 |
| `rules revision workflow` | 3 | 72, 77, 73, 74, 76, 28 | 370,9 ms | 30,6 ms | 6 | 0 |

Die Dateizahlen stammen aus der instrumentierten Core-Kontrolle je Frage.
Beide Zugangswege lieferten dieselben Passagen. Bei einem separaten Nachtest
mit den drei Fragen, sechs weiteren Formulierungen aus den Vorversuchen
und der früheren Kontrollfrage `rules post-approval edits` erreichten vier
von zehn Formulierungen Zeile 73. Alle elf Core-Wiederholungen je Formulierung
stimmten mit der jeweiligen MCP-Auswahl überein. Das ist eine gezielte
Stichprobe der Suchbegriffe. Die sechs Fehlversuche betreffen die begrenzte
Trefferliste. Die Regel war im Original vorhanden.

## Übergaben und Wiederaufnahme

Auftrag `17db82b630a9` und Thread `48c372573b73` blieben über die Pause
hinweg identisch. Angegeben sind die ersten zwölf Hex-Zeichen der SHA-256-Werte.
Der Client prüfte die vollständigen Identitäten und Inhalte. Das fünfte Paket
enthielt erstmals die vier Entwürfe.

| Übergabe | Schritt | Aufruf | Eingabe | Rückgabe |
|---|---|---|---|---|
| Auftrag | 119719e44bbe | 7d62041c7502 | 7482329fdbee | cb21b3dae161 |
| Fundstellen 1 | 2042201dec94 | 9aca6b1de8a1 | 62c90b4ed0f2 | ac0b6d59b66a |
| Fundstellen 2 | 53ff490a9db0 | 097dc34d2afe | f513338060e6 | d80b981f9ee4 |
| Fundstellen 3 | d3a430bb7d69 | fdcb3f6594a7 | b9415a393e28 | df64edcb28fb |
| Vergleich | 724c06703f0a | 677d8bd591c9 | 83edd36574f7 | 2539c0c65c09 |

Der Thread wurde bestätigt abgemeldet. Der Zustand des synthetischen Runs
blieb bytegleich. Die temporären Profile wurden entfernt. In ihnen wurden
beim Schließen keine JSONL-Sitzungsdateien gefunden. Das normale Codex-Profil
erhielt keinen Hook und keine neue Konfiguration.

## Abgebrochene Versuche und Korrektur

| Versuch | Letzter beobachteter Stand | Gemeldete Tokens |
|---|---|---:|
| 1 | Erste eigene Frage beantwortet, nächste Zustellung unbestätigt. Genaue Ereignisfolge unbekannt. | 838 |
| 2 | Die dritte Suchfrage überschritt die anfängliche Grenze des Testaufbaus. Die zusätzliche Begrenzung wurde entfernt. | 4.119 |
| 3 | Zweite Suche fand die Regel auf Rang vier. Die Zustellung blieb unbestätigt. Der folgende lokale Versuch reproduzierte eine frühe Startmeldung. | 2.030 |
| 4 | Vorhersage vollständig. Die Startmeldung für den Vergleich kam vor der RPC-Antwort. Die Entwürfe blieben gesperrt. | 3.937 |

Nach jedem Abbruch wurde das Ende des separaten Prozesses geprüft. Der
nächste Prüfer begann mit der ursprünglichen Aufgabe. Der Test übernahm
weder eine Vorhersage noch einen früheren Dialog. Für alle fünf Live-Versuche
zusammen liegen Zählerstände über 22.866 Tokens vor. Abgebrochene Anfragen
können im letzten gemeldeten Stand fehlen.

Im lokalen Kontrollversuch kamen teilweise auch Beginn und Ende des neutralen
Abruftexts vor der Antwort auf `turn/start`. Der korrigierte Client gleicht
diesen festen Text mit dem erwarteten Inhalt ab. Erst wenn Startmeldung und
Antwort dieselbe Schritt-ID bestätigen, darf ein Werkzeugaufruf Daten erhalten.
Im erfolgreichen Live-Lauf kam beim vierten Schritt die Startmeldung zuerst.

Der lokale Belastungstest mit vorgegebenen Antworten bestand 416 von 416
Schritten in 32 Threads. Bei 48 Schritten kam die Startmeldung zuerst, davon
bei 22 auch schon der Beginn des neutralen Abruftexts. Ein weiterer lokaler
Prozessabbruch nach der Vorhersage führte zu keiner Entwurfsausgabe. Der
Ersatzauftrag musste eine neue Vorhersage liefern. Die
[automatisierte Matrix](../../scripts/native-probes/lib/codex-ur-review-cases.mjs)
bestand alle 45 Fälle einschließlich der Gegenproben mit fehlenden,
doppelten und fremden Ereignissen.

## Stand des Kandidaten

| Bestandteil | SHA-256 |
|---|---|
| ur-review.js | `bfb4e09e314fed2893557c0688ae65b72ffc8f3153c686d70b016b902aad14ff` |
| review-transport.js | `2acde189d218997838f7437f55247591b445823be0717470e70e01956c4ee44a` |
| create-agdf-0.33.1.tgz | `8b52726f766c14b0b0896cbbbed70ea61bd067df2de4996aef6a1173bf7cc343` |

Build, Paketprüfung, Laufzeitintegrität, Wartungstests, 143 deterministische
Skill-Fälle und 56 Kompatibilitätsszenarien bestanden. Die automatische
Anbindung in einer normalen Benutzersitzung, die sichtbare Behandlung
unklarer Zustellungen und Claude Code sind weiterhin gesondert nachzuweisen.
