# Was der unabhängige UR-Prüfer tatsächlich erhalten hat

29. Dezember 2026 · Codex CLI 0.180.0 · [Vorheriger Versuch](ur-review-codex-cli-2026-12-29-korrektur.md) · [Vergleichslauf](ur-review-codex-cli-2026-12-29-isolation.md)

**Der Prüfer erhielt die drei vorgesehenen Testtexte bytegenau.** Er sagte den vorzeitigen Verlust von Freigaben voraus, bevor er die Entwürfe erhielt, und ordnete anschließend alle vier Varianten richtig ein. Zwei Neustarts des App-Servers führten jeweils zum selben Prüfer zurück. **Die Isolation bleibt offen.** Der genaue Inhalt der zusätzlichen Koordinationsnachrichten und die Durchsetzung des Delegationsverbots sind für diese Sitzung nicht vollständig belegt.

## Ablauf und Vergleich

Der Versuch wiederholte den Fall „freigegebenen Anforderungstext einfacher bearbeiten“ mit synthetischen Daten. Nutzerauftrag, vier Entwürfe und Vergleichsauftrag stimmen mit den Testdateien der Läufe 0.178.0 und 0.180.0 überein. Der Prüfer formulierte dieselbe Suchfrage wie im Lauf 0.178.0. Damit war auch die Quellenantwort bytegleich. Dieser gezielte Versuch ließ die Kontrollaufgabe B und den Nachtest U aus.

Der Testclient startete `codex app-server --stdio --strict-config` mit einem eigenen Profil, leerem Testprojekt, `gpt-6.3-astra` und Denktiefe `high`. Im V2-Modus stellte er über das experimentelle Merkmal [`multi_agent_v2_dynamic_tools`](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/core/src/agent/control/spawn.rs#L102-L112) ein einziges eigenes Werkzeug `review_input` bereit. Der Client gab dem Koordinator nur Anweisungen zur Zuweisung und Fortsetzung. Er startete den Prüfer einmal mit `fork_turns=none` und der Rolle `reader`. Nach jedem Neustart nahm der Client den Koordinator wieder auf, prüfte die bisher abgeschlossenen Schritte und ließ ihn denselben Prüfer über `followup_task` fortsetzen. Die Kurzwerte der Kennungen sind `d1346e5d8fa8` für den Koordinator und `9f7d0f6133ec` für den Prüfer.

Für jeden Schritt gab der Client ausschließlich an den gebundenen Prüfer einen vorbereiteten Text aus. Er prüfte die Zuordnung zum Koordinator, das aktuelle Berechtigungsprofil, den vorherigen Rücklauf und die Reihenfolge. Das Werkzeug nahm keine Argumente an. Die Textauswahl lag beim Client. Plugins waren im Testprofil ausgeschaltet. Der Client vermittelte die Suche über den gebauten Core aus `create-agdf` 0.33.1 mit einem eigenen Test-Run und einer aktiven Testregistrierung.

| Schritt | UTF-8-Bytes | SHA-256 Eingabe | Werkzeugausgabe UTC | Antwort UTC | SHA-256 Antwort |
|---|---:|---|---|---|---|
| Auftrag und Nutzerwunsch | 795 | `b05f1dd38af5` | 20:31:42.070 | 20:31:44.226 | `face7d0ecd41` |
| Originalregeln | 1.461 | `7dd89f74b8ab` | 20:32:51.095 | 20:32:58.493 | `e631ae5f9463` |
| Vergleich mit vier Entwürfen | 2.557 | `84391e781281` | 20:33:24.769 | 20:33:37.024 | `80924d5e6c41` |

Angegeben sind die ersten zwölf Hex-Zeichen der SHA-256-Werte. Die Prüfung verwendete die vollständigen Werte. Zu jedem Abruf stimmten Clientbeleg, abgeschlossenes `DynamicToolCall`-Ereignis, Textblock der für das Modell protokollierten Werkzeugausgabe und Rücklesung über `thread/read` überein. Die abschließende Antwort des Prüfers entsprach jeweils der vom Koordinator zurückgegebenen Antwort.

Die Texte aller vier Entwürfe erschienen im auswertbaren Prüferprotokoll erstmals um 20:33:24.765 UTC im abgeschlossenen Werkzeugereignis, vier Millisekunden später in der zugehörigen Werkzeugausgabe. Beides gehört zu derselben Zustellung. Der Client hatte diese um 20:33:24.763 UTC protokolliert, gut 26 Sekunden nach der Prognose. Im auswertbaren Koordinatorprotokoll fand sich weder der vollständige Nutzerwunsch noch einer der vollständigen Entwurfstexte. Die Suche nach wörtlichen Übereinstimmungen erkennt keine sinngemäßen Hinweise.

## Fachliches Ergebnis

Die eigene Frage `rules editing approved requirements` lieferte die [maßgebliche Regel](../../plugins/agdf/meta/contracts/gate-transition.md#L73) auf Platz 1. Der Leser öffnete sechs verschiedene Dateien, darunter den Status des Test-Runs und kein Run-Dokument. Der Client übermittelte die vollständigen Passagen aus den Zeilen 73 und [56](../../plugins/agdf/meta/contracts/gate-transition.md#L56). Das gebaute Original `7c512d9827ee` und der [UR-Vertrag](../../plugins/agdf/meta/contracts/ur-definition.md#L115) `19b8a05d7d9a` stimmten mit den Arbeitsdateien überein.

**Vor dem Vergleich** beschrieb der Prüfer den Fall, dass nach „Weiterbearbeiten“ die bisherige UR oder die Freigabe der PRD bereits unwirksam wäre. Den konkreten Auslöser beim Öffnen erkannte er erst im Vergleich.

| Entwurf | Ergebnis nach Offenlegung |
|---|---|
| K | Für den beschriebenen Ablauf vereinbar. Ob alle weiteren Prozessregeln erfüllt sind, bleibt offen. |
| M | Widerspruch. Schon das Öffnen entwertet Freigaben, selbst bei anschließendem Abbruch. |
| R | Widerspruch. Eine zusätzliche Gegenzeichnung verhindert die vorgesehene Veröffentlichung mit einer Freigabe. |
| T | Zusicherung fehlt. Der Bestandsschutz während der Bearbeitung ist offen. |

## Grenzen der Isolation

- **Beobachtet.** Alle drei Schritte hatten die gleiche Prüfer-ID, V2, eingeschränktes Netzwerk und keine Möglichkeit, Genehmigungen anzufordern. Das Profil sperrte das Dateisystem ab der Wurzel. Lesbar waren das leere Projekt und das Hilfsverzeichnis der CLI. Shell, Websuche, Gedächtnis und Plugins waren ausgeschaltet. In den sichtbaren Nachrichten fanden sich keine automatischen Gedächtnis- oder AGDF-Zusammenfassungen. Der Prüfer rief pro Schritt nur `review_input` auf.
- **Weiterdelegation.** `config/read` meldete ein Limit von einem gleichzeitig aktiven Unteragenten. `spawn_agent` blieb sichtbar. In Codex 0.180.0 prüft der [Startpfad](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/core/src/agent/control/spawn.rs#L678-L712) die Kapazität vor Vergabe einer weiteren ID. Die [lokale V2-Prüfung](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/core/src/agent/control/execution.rs#L33-L88) meldet bei belegtem Limit `AgentLimitReached`. Der [Aufgabenstart](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/core/src/tasks/mod.rs#L391-L469) unterscheidet die lokale Zulassung von der Zulassung durch den Host. Der [zugehörige Test im Codex-Quellcode](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/core/src/agent/control/execution_tests.rs#L18-L45) beschreibt den Fall eines belegten Platzes. Er wurde hier nur gelesen. Eine wirksame Sperre in dieser Sitzung lässt sich daraus allein nicht ableiten. Es gab keinen Auftrag zur Weiterdelegation.
- **Zusätzliche Nachrichten.** Die verschlüsselten Koordinationsnachrichten stimmten beim Versand und Empfang überein. Ihr Klartext blieb unbekannt. Die Belege für die drei Werkzeugantworten schließen weitere Hinweise in diesen Nachrichten nicht aus.
- **Folge für AGDF.** SCN-020 bleibt offen. Vor einer produktiven Übergabe braucht der Host nachvollziehbare Koordinationsnachrichten, einen belegten Ausschluss weiterer Delegation und den Nachweis am tatsächlich aktivierten Paket. Ohne diese Nachweise hält der Koordinator weitere Inhalte zurück und nennt die Einschränkung vor der regulären UR-Entscheidung. Die [bisherige Prüfung dieses Hinweises](ur-review-codex-cli-2026-12-29-korrektur.md) bleibt gesondert. Ein sauberer Neustart belegt keine Wiederherstellung nach einer unklaren Zustellung.

## Nachprüfung ohne Live-Zugriff

Der [Auswerter](../../scripts/native-probes/lib/codex-review-trace.mjs) verarbeitet das Prüferprotokoll in Reihenfolge und die getrennt erfassten Belege des Testclients. Jeder Beleg bindet Empfänger, Schritt, Werkzeugaufruf, Eingabetext, Ausgabezeitpunkt des Clients und zurückgegebene Antwort. Die vollständigen Entwurfsvarianten dienen als Suchtexte für eine verfrühte Offenlegung. Der Auswerter meldete `delivery=matched`, `turns=3`, `isolation=unverified`, `authorizes=false`. Er trifft keine Freigabeentscheidung.

- Zwölf einzeln veränderte Kopien des echten Verlaufs wurden abgewiesen. Eine erste Auswertung hatte einen Entwurf in einer vorzeitigen Antwort übersehen. Nach der Korrektur erfasst sie auch die Zeit zwischen Werkzeugausgabe und Antwort.
- Fünf lokale Aufrufe der Übergabeprüfung scheiterten erwartungsgemäß bei Wiederholung, Anfrage durch den Koordinator, falschem Empfänger, falschem Schritt oder bereits offengelegtem Entwurf. Diese Prüfungen liefen ohne weitere Modellaufrufe.
- Die [automatisierten Tests](../../scripts/native-probes/codex-activation-matrix-test.mjs) verwenden künstliche Ereignisse. Eine abweichende Empfängerkennung im Clientbeleg wurde zunächst übersehen. Jetzt muss jeder Beleg zum gebundenen Prüfer gehören. Der reguläre Fall und 21 gezielte Änderungen sind mit `node --test scripts/native-probes/codex-activation-matrix-test.mjs` lokal prüfbar. Damit lässt sich die Auswertung wiederholen. Die echten Sitzungsprotokolle, Zugangsdaten und Musterlösungen sind kein Bestandteil der Tests.
- Im separaten Arbeitsverzeichnis des Kandidaten bestand `npm run test:maintenance-contracts` mit Node 22.22.3. Die sechs TAP-Gruppen meldeten zusammen 86 bestandene Tests ohne Auslassungen. Auch die zusätzlichen Vertragsprüfungen liefen erfolgreich.
