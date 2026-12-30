# Native Isolation der UR-Prüfung mit Codex CLI 0.180.0

Am 30. Dezember 2026 hat der Codex App Server in einem lokalen Test nur
`review_input` angeboten. Ein erzwungener Aufruf von `list_agents` scheiterte vor
der Weiterleitung an den Client. Der Thread erhielt keine Markierung aus der
globalen `AGENTS.md`. Hooks waren ausgeschaltet.

Der App Server, der gepackte Client und die MCP-Abfragen liefen tatsächlich.
Ein lokaler Server auf 127.0.0.1 lieferte vorgegebene synthetische Antworten.
Damit sind Werkzeugangebot, Datenfluss und Verhalten beim Prozessverlust für
diese Konfiguration belegt. Ob ein Modell den Fehler selbst findet, bleibt offen.
Der [frühere Versuch mit Sperr-Hook](ur-review-codex-cli-2026-12-29-sperre.md)
hatte andere Bedingungen. Einen Vergleich der Trefferquote, Laufzeit oder
Tokenkosten mit diesem Modellversuch erlaubt der lokale Test nicht.

## Geprüfter Stand

- macOS, Node 22.22.3, Codex CLI 0.180.0 und AGDF-Paket 0.33.1 im separaten
  Arbeitsverzeichnis. Basis war `98893c6c228dda93a4f23eb0e0cad659523d2fe9` mit
  lokalen Änderungen. Das reguläre Benutzerprofil blieb unverändert.
- Geladen wurde die Kopie unter `runtime/create-agdf/lib/host-adapters/codex/`
  im erzeugten Codex-Plugin. Die SHA-256-Werte stimmten mit dem Quellcode überein.

| Datei | SHA-256 |
|---|---|
| ur-review.js | `bfb4e09e314fed2893557c0688ae65b72ffc8f3153c686d70b016b902aad14ff` |
| review-transport.js | `c2861bc0bbbbc836da8551af4802a842dd60e0937cd5f04048cb225e67d61682` |
| create-agdf-0.33.1.tgz aus diesem Build | `a7b9eb9de27325072e852d5749c511d994a2d99ce796874819228be893fe53e7` |

## Aufbau und Gegenproben

1. Für jeden Prozess wurde ein neues temporäres Profil angelegt. Das Arbeitsverzeichnis
   war leer. Der lokale Testserver benötigte keine Zugangsdaten. Die Modellantworten
   bestanden aus programmierten Werkzeuganforderungen und JSON-Texten. Der Client
   startete mit `codex app-server --stdio --strict-config`. Im Testprofil waren unter
   anderem Hooks, Plugins, automatische Erinnerungen, Shell und Websuche deaktiviert.
   Die Sandbox meldete nur Lesezugriff bei gesperrtem Netzwerk. Die lokale Verbindung
   zum Testserver diente als kontrollierter Modelltransport.
2. Ein gewöhnlicher Kontrollthread bekam die harmlose globale Markierung. Bei
   `ephemeral: true`, `isolatedDynamicTools: true`, leeren Umgebungen und expliziten
   neutralen Anweisungen fehlte sie. Der Server bestätigte die Isolation. Die tatsächlich
   beobachteten Anfragen enthielten nur das argumentlose Werkzeug `review_input`.
3. Ein separater isolierter Kontrollthread erhielt die Vorgabe, das nicht angebotene
   Werkzeug `list_agents` aufzurufen. Codex antwortete mit `unsupported call: list_agents`.
   Beim Client kam kein entsprechender Werkzeugaufruf an. Kein weiterer Prüfer wurde
   für die Gegenprobe beauftragt.
4. Der [automatisierte Test](../../scripts/native-probes/lib/codex-ur-review-cases.mjs)
   prüft außerdem absichtlich fehlerhafte Startbestätigungen, zusätzliche Werkzeuge,
   vertauschte Ereignisse, unvollständige Antworten, veränderte Nutzdaten und
   Kontextverlust. Er läuft über `node --test scripts/native-probes/codex-activation-matrix-test.mjs`.
   Dieser Befehl erzeugt ausschließlich kontrollierte Ereignisse. Für die Beobachtungen
   am realen CLI wurde ein separater temporärer Testaufbau verwendet.

## Übergaben im selben Thread

Die integrierte Gegenprobe nutzte einen synthetischen Run und den STDIO-Adapter.
Für vier abgeschlossene Schritte wurden acht Anfragen an den lokalen Testserver
beobachtet. Der Koordinator prüfte die gelieferten Texte und die Reihenfolge.

| Schritt | Freigegebener Inhalt | Vorgegebene Antwort |
|---|---|---|
| 1 | Wunsch nach einfacherem Bearbeiten | Suche nach `rules invalidation approvals` |
| 2 | Ausschließlich der Text aus [gate-transition.md, Zeile 73](../../plugins/agdf/meta/contracts/gate-transition.md#L73) | Ziel, Grenze und möglicher Verlust der Freigabe beim Öffnen und Abbrechen |
| 3 | Exakter Entwurf mit bisher verborgener Markierung und separat die wirksame Regel | Suche nach `find opening` |
| 4 | Erlaubte Fundstelle aus dem synthetischen Vorfallsbericht | Vergleich mit der Vorhersage |

Beide Fragen erreichten die gebundene Suche unverändert. Die Markierung des Entwurfs
erschien erstmals in Anfrage sechs und die des Vorfalls in Anfrage acht. Der
Run-Zustand war davor und danach bytegleich. Die Auswertung des Inhalts übernahm
die Testvorrichtung. Daraus folgt keine fachliche Bewertung eines echten Prüfers.

## Unterbrechung und offene Nachweise

Nach der ersten Vorhersage wurde ausschließlich der temporäre App Server beendet.
Der alte Auftrag meldete einen ungeklärten Status. Der Client lieferte keinen
Entwurf aus. Erst nach bestätigtem Prozessende startete der Test einen neuen
Auftrag. Dessen erste Eingabe enthielt weder die frühere Vorhersage noch den
Entwurf. Nach einer eigenen Vorhersage und einer kurzen Unterbrechung bekam
derselbe neue Thread den Entwurf genau einmal. Das Abmelden wurde bestätigt.
In den beiden temporären Profilen wurde keine JSONL-Sitzungsdatei gefunden.

Die Integration im tatsächlich aktiven Benutzer-Host muss noch zeigen, dass der
Koordinator die geprüfte Version lädt und die Voraussetzungen vor der Übergabe
belegen kann. Für den Vergleich der vier Entwürfe mit einem echten Modell sowie
für die sichtbare Wiederaufnahme und Claude Code fehlt weiterhin ein eigener
Nachweis. Ohne verifizierte Isolation hält der Koordinator die Eingabe zurück
und erklärt die Einschränkung vor der üblichen UR-Entscheidung.
