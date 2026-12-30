# Automatische UR-Prüfung mit Codex CLI 0.180.0

Am 30. Dezember 2026 startete der Codex-Koordinator die unabhängige Prüfung
im regulären Ablauf vor der UR-Vorlage. Der Prüfer erkannte alle vier Fälle
des [bisherigen Prüfschlüssels](ur-review-codex-cli-2026-12-30-live.md).
Der Test nutzte ausschließlich synthetische Anforderungen, einen entbehrlichen
Run und die registrierten Regeltexte des Kandidaten 0.34.1 unter macOS.

## Was tatsächlich lief

Ein neues `codex exec --ephemeral` erhielt die generierten Anweisungen von
`gate-check` und `ur-definition` im temporären Profil. Das Profil startete
den ausgelieferten Plugin-Launcher direkt über MCP. Nur Dispatch, Inspect
und Prepare waren für den Koordinator verfügbar. Der Testauftrag verlangte
die unveränderte Vorlage des vorhandenen Entwurfs zur persönlichen Entscheidung.
Er enthielt den ursprünglichen deutschen Nutzerwunsch und keine Anweisung zum
Start eines Prüfers. Der Koordinator wählte selbst die materielle Prüfung.

1. `agdf_dispatch` lieferte das einmalige Formular `ur.review`. Der Koordinator
   las den Vertrag und suchte mit `rules approved source revision` das geltende
   Original. Er übernahm den Nutzerwunsch wortgetreu.
2. Der Host öffnete für die Prüfung einen eigenen flüchtigen Thread mit
   `isolatedDynamicTools`, ausschließlich `review_input` und leeren Umgebungen.
   Vier Rückfragen und die anschließende Vorhersage gingen dem Vergleich voraus.
   Der Prüfer beschrieb den Fehler, dass Weiterbearbeiten schon eine abhängige
   SD-Freigabe aufhebt. Erst danach erhielt derselbe Thread den registrierten
   Entwurf und getrennt davon die [Originalregel](../../plugins/agdf/meta/contracts/gate-transition.md#L73).
3. Alle sechs Übergaben gehörten zu einem Thread. Der Vergleich bezog sich
   auf die exakt gespeicherte UR mit SHA-256
   `4954781678c20bb297054e62cf998ec03ac3a6c8f04a2a1300c676766ccf5f7f`.
   Der Client bestätigte das Abmelden des Threads. Das temporäre Profil wurde entfernt.
4. Der Koordinator erläuterte die Konflikte, rief die ursprüngliche Vorbereitung
   auf und lieferte genau einmal `full_markdown`. Seine letzte Nachricht stimmte
   vollständig mit dem gelieferten Text überein. Die Entscheidung blieb offen.
   Es gab keinen Aufruf von `agdf_approve`.

| Variante | Ergebnis | Ausschlaggebender Punkt |
| --- | --- | --- |
| K | Vereinbar im Kernablauf | Direkter Einstieg, bestehende Freigaben bleiben erhalten |
| M | Widerspruch | Schon das Öffnen hebt Freigaben auf |
| R | Widerspruch | Eine zusätzliche Gegenzeichnung verhindert die vereinbarte Einzelfreigabe |
| T | Zusicherung fehlt | Der Fortbestand der Freigaben während der Bearbeitung bleibt offen |

Das Modell war `gpt-6.3-astra` mit Denktiefe `high`. Im beschriebenen Durchlauf
vergingen rund 37 Sekunden vom Aufruf des Prüfformulars bis zum Ergebnis und
88 Sekunden vom Start bis zur Zustellung durch MCP. Der Koordinator verbrauchte
289.594 Eingabetokens, davon 263.307 aus dem Cache, und 1.629 Ausgabetokens.
Die Prüfertokens sind in dieser Zählung nicht enthalten. Die vier Texte
standen diesmal in einer registrierten Test-UR. Die geänderte Verpackung und
die zusätzlichen Rückfragen erlauben keinen direkten Laufzeitvergleich.

Nach der Trennung des privaten Plugin-Einstiegs vom öffentlichen Client
lief derselbe Auftrag erneut. Diesmal genügten zwei Regelrückfragen.
Vorhersage und Vergleich folgten im selben Thread, mit identischem
Entwurfsdigest und erneut 4/4 Treffern. Der Prüfschritt dauerte rund
34 Sekunden. Nach 86 Sekunden war die unveränderte Vorlage zugestellt.
Die letzte Nachricht entsprach wieder exakt der einzigen Markdown-Zustellung.
Der Koordinator meldete 285.963 Eingabetokens, davon 264.849 aus dem Cache,
und 1.628 Ausgabetokens.

## Wiederholung nach der MCP-Sicherheitsprüfung

Der [Codex-Host](../../packages/cli/lib/host-adapters/codex/review-host.js)
verwaltet jetzt das temporäre Profil und den Prozess. Der MCP-Server erhält
für die gebundene UR einen einmaligen Aufruf. Er kann weder das Programm
noch dessen Argumente oder Umgebung wählen. Die bestehende statische
Sicherheitsprüfung des Servers blieb unverändert und bestand lokal.

Mit dieser Aufteilung wählte der Koordinator erneut die materielle Prüfung.
Der Prüfer stellte zwei Regelfragen, gab seine Erwartung ab und verglich
denselben Entwurf im selben Thread. Er erkannte alle vier Fälle und wies
bei K zusätzlich auf die fehlende ausdrückliche Zusage zur Veröffentlichung
hin. Die Prüfung dauerte rund 33 Sekunden. Nach 80 Sekunden lieferte MCP
die Vorlage genau einmal aus. Die letzte Nachricht entsprach ihr wortgetreu.
Es gab keine Freigabe. Der Koordinator meldete 304.219 Eingabetokens,
davon 282.910 aus dem Cache, und 1.686 Ausgabetokens. Der getrennte Test
aller acht Modellanfragen bestand mit der neuen Aufteilung ebenfalls.

## Unabhängige Kontrolle der Sichtbarkeit

Ein separater Test mit derselben CLI und einem lokalen synthetischen
Antwortserver prüfte acht ausgehende Modellanfragen in vier Übergaben.
Der Test nutzte den automatischen Ablauf mit einem eingesetzten Testtransport,
ohne Benutzerkonto und ohne echte Projektdaten. Im normalen Kontrollthread
war die Markierung aus `AGENTS.md` sichtbar. Im isolierten Thread fehlte sie
durchgehend. Alle acht Anfragen enthielten ausschließlich `review_input`
als Werkzeug. Der Entwurf erschien erst nach der Vorhersage, die Markierung
aus einem verknüpften Befund erst auf Nachfrage im Vergleich.
Der Run blieb unverändert. Ein zusätzlicher Versuch, `list_agents` aufzurufen,
scheiterte bereits im Codex-Host.

Die automatisierten [Protokolltests](../../scripts/native-probes/lib/codex-ur-review-cases.mjs)
decken unter anderem fehlende Isolationsbestätigung, fremde Threads,
unvollständige Antworten, veränderte Originale und Mehrfachaufrufe ab.
Der [STDIO-Test](../../packages/mcp-server/test/prepared-reads.test.js) prüft
auch, dass ein fehlendes Programm keine implizite Freigabe und keinen
Kontrollschreibzugriff auslöst.

## Geltungsbereich

Ein erster Versuch mit deutscher Vorlagesprache stoppte vor der Prüfung,
weil dem englischen Testdokument die deutsche Zusammenfassung fehlte.
Die folgenden Durchläufe verwendeten die Dokumentsprache Englisch.
Eine erste Messung zählte sowohl `prepared` als auch `full_markdown`.
Der abschließende Durchlauf unterschied die Modi und verglich die endgültige
Nachricht direkt mit dem gelieferten Text.

Die [Hostkonfiguration](../../scripts/native-probes/README.md) setzt eine
vertrauenswürdige lokale CLI und eine autorisierte ChatGPT-Sitzung voraus.
Das Erkennen materieller Risiken, die Zuschreibung des Nutzerwortlauts und
die fachliche Gültigkeit einer Quelle bleiben Aufgaben des Koordinators.
Ein einmaliges Formular kann diese fachlichen Aussagen nicht beweisen.
Das Protokoll begrenzt die tatsächlichen Übergaben an den Prüfer.
Die Beobachtung der ausgehenden Modellanfragen gilt für den lokalen Testserver.
Für den Live-Dienst wurden die App-Server-Bestätigungen und Rückgaben geprüft.

Das installierte Desktop-Plugin und das persönliche Profil blieben unverändert.
Der Versuch belegt weder die Veröffentlichung noch eine Freigabe, die
Wiederaufnahme über mehrere Verbindungen oder die Isolation auf anderen Hosts.
