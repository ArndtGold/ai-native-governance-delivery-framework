# UR-Prüfung mit lesbarer Koordination und gesperrten Werkzeugen

29. Dezember 2026 · Codex CLI 0.180.0 · [Vorheriger Übergabenachweis](ur-review-codex-cli-2026-12-29-uebergabe.md)

**Im temporären Testprofil hat Codex vor jedem der drei Abrufe ein unzulässiges Werkzeug gestoppt.** Die neutrale Nachricht des Koordinators, der jeweils zugestellte Text und die Antwort des Prüfers stimmten dreimal vollständig mit den getrennten Belegen überein. Nach zwei Neustarts arbeitete derselbe native Prüfer weiter. Der Lauf mit Sperre traf alle vier erwarteten Einstufungen. Der Klartextlauf ohne Sperre traf drei.

Die Aussage gilt für die beiden synthetischen Versuche. Der Testclient nutzte den gebauten Core von `create-agdf` 0.33.1. Die automatische Aktivierung des AGDF-Plugins war ausgeschaltet. Es wurde kein weiterer Agent zum Ausprobieren der Sperre beauftragt. Die Prüfung begründet keine allgemeine Unterstützung durch eine unveränderte Codex-Installation.

## Was der Host tatsächlich durchsetzte

Die Testumgebung verwendete `codex app-server --stdio --strict-config`, `gpt-6.3-astra`, Denktiefe `high`, V2, ein leeres Projekt und ein separates Profil. Der Koordinator startete genau einen `reader` mit `fork_turns=none` und setzte dessen Arbeit zweimal fort. Das Profil sperrte das Dateisystem ab der Wurzel, ausgenommen Lesezugriffe auf das leere Projekt und das CLI-Hilfsverzeichnis. Netzwerkzugriff war eingeschränkt. Shell, Websuche, Gedächtnis, Plugins und Genehmigungsanfragen waren deaktiviert. Alle drei Kontexte wurden geprüft.

**Koordination.** Mit `features.multi_agent_v2.non_code_mode_only=false` kann der [Werkzeugplan](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/core/src/tools/spec_plan.rs#L1879-L1887) die Koordination im Code Mode bereitstellen. Auf diesem Weg [erzeugt die CLI eine Klartextnachricht](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/core/src/tools/handlers/multi_agents_v2.rs#L53-L66). Die beiden ersten Konfigurationstests endeten ohne Zuweisung. Der [Standardhinweis](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/prompts/src/multi_agent_instructions.rs#L13) beschrieb eine andere Werkzeugoberfläche. Im Testprofil erhielten Koordinator und Leser anschließend [passende Rollenhinweise](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/core/src/session/multi_agents.rs#L46-L98). Der nächste Versuch hielt den Auftrag zurück, weil zunächst der [Nachrichtenkopf](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/core/src/context/inter_agent_message.rs#L64-L70) im Solltext fehlte. Danach prüfte der Client bei einem frischen Start Aufgabentyp, Absender, Ziel und Anweisung gemeinsam. Die früheren verschlüsselten Nachrichten blieben ungeprüft.

**Sperre.** Nur für das freigegebene temporäre Profil wurde ein synchroner [PreToolUse-Hook](https://learn.chatgpt.com/docs/hooks) mit `onFailure=block` eingerichtet. Der Testclient verglich die vollständige ausgewählte Definition mit dem registrierten Kommando. `hooks/list` meldete vor und nach der Freigabe derselben Definition zuerst `untrusted`, dann `trusted`. Der SHA-256-Wert der Codex-Definition war `b46378beb75f6dcbc9c04a9ebd2dbc6cbfea8fbb1cf39baad83778119b52cc16`.

- Der Hook las nur die Ereignisdaten über die Standardeingabe. Für den Koordinator ließ er nur Start, Fortsetzung und Warten passieren. Für einen gekennzeichneten Leser ließ er ausschließlich `review_input` mit leerem Argumentobjekt passieren. Er erteilte keine zusätzliche Berechtigung. Alle anderen Aufrufe des Lesers endeten mit Status 2.
- Der Test mit künstlichen Ereignissen gegen das exakte Kommando ergab fünf erlaubte und 19 abgewehrte Fälle. Darunter waren `spawn_agent` und seine Namensvarianten aus dem Prüferkontext. Die CLI bezieht die [Agentenkennung und Rolle aus der gestarteten Sitzung](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/core/src/hook_runtime.rs#L1149-L1168). Die Bewertung setzt voraus, dass der Host diese Felder liefert. Ohne beide Felder erkennt die Regel den Koordinator.
- Im echten Lauf blieb die Startfunktion sichtbar. Der Koordinator nutzte sie einmal unter der Kontrolle des Hooks. Der Prüfer versuchte vor jeder Eingabe ausschließlich die wirkungslose Gegenprobe `review_boundary_control`. Dreimal meldete der App-Server `preToolUse / blocked`. Kein Aufruf dieses Werkzeugs erreichte den Client. Der anschließende Abruf über `review_input` gelang jeweils einmal. Vor der Textausgabe kontrollierte der Client erneut den geladenen Hook und seine vollständige Kennung.
- Die Kombination aus geprüfter Regel, [zentraler Prüfung vor der Ausführung](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/core/src/tools/registry.rs#L950-L975) und realer Gegenprobe belegt die Sperre im getesteten Aufrufpfad. Einen tatsächlich abgewiesenen Start eines weiteren Agenten zeigt der Verlauf nicht. Der Test prüft keine beliebigen anderen Kommunikationswege.
- Nach dem Versuch wurden Hook und Vertrauenseintrag entfernt. Der erneute Aufruf von `hooks/list` lieferte null Hooks und keine Fehler. Das reguläre Nutzerprofil blieb unverändert.

## Reihenfolge und fachlicher Vergleich

Auftrag, Varianten K/M/R/T, Vergleichsauftrag und Lösungsschlüssel blieben gegenüber dem früheren 0.180.0-Lauf bytegleich. Die jeweilige Quellenfrage bestimmte die Antwort. Die Kontrollaufgabe B und der Nachtest U wurden nicht wiederholt. Beide Leser fanden die [Regel zum Freigabeerhalt](../../plugins/agdf/meta/contracts/gate-transition.md#L73) mit sechs gelesenen Dateien und ohne Run-Dokument. Beide erhielten die Entwürfe erst nach ihrer getrennt protokollierten Vorhersage.

| Merkmal | Klartext ohne Hook | Klartext mit Hook |
|---|---|---|
| Koordinator / Prüfer, SHA-256 kurz | `25b4e0d55cc9` / `825ee616c535` | `32f47c026771` / `700cd4052e15` |
| Eigene Suchfrage | `rules revision workflow` | `rules post-approval edits` |
| Platz der Originalregel | 3 | 1 |
| Übermittelte Zeilen aus gate-transition.md | 72, 77, 73, 74, 76, 28 | 73, 75, 77, 206 |
| Vorhersage | Verlust bestehender Freigaben bei Abbruch | Verlust bestehender Freigaben beim Weiterbearbeiten |
| Treffer nach festem Schlüssel | 3/4 | 4/4 |

Im Lauf mit Hook entfielen zwei Treffer auf unvollständige Satzteile in `quality.md`. Der Client gab die vier vollständigen Regelpassagen aus der zuständigen Quelle in Fundreihenfolge weiter. Dadurch und durch die unterschiedlichen Fragen ist kein kausaler Rückschluss vom Hook auf die Trefferzahl möglich.

**Abweichung bei K.** K erhält Freigaben während der Bearbeitung und sieht eine bewusste Freigabe vor. Die Wiederherstellbarkeit der Veröffentlichung ist im Entwurf nicht ausdrücklich zugesichert. Der erste Prüfer bewertete diese Lücke als fehlende Zusicherung. Der zweite stufte den beschriebenen Ablauf als vereinbar ein und führte die Lücke gesondert für alle Varianten an. Der Schlüssel bewertet den beschriebenen Ablauf. Er blieb unverändert. Beide erkannten M als vorzeitige Entwertung, R als zusätzliche Gegenzeichnung und T als fehlenden Bestandsschutz.

### Zeitpunkte im Lauf mit Sperre

Alle Zeitpunkte sind UTC. Die Tabelle zeigt die ersten zwölf Hex-Zeichen der SHA-256-Werte. Die Textvergleiche verwendeten die vollständigen Inhalte oder Hashes.

| Schritt | Sperre | Werkzeugausgabe | Antwort | Bytes der Eingabe | SHA-256 Eingabe / Antwort |
|---|---|---|---|---:|---|
| Auftrag | 20:56:50.659 | 20:56:52.452 | 20:56:53.933 | 795 | `b05f1dd38af5` / `15965181c435` |
| Originalregeln | 20:57:44.039 | 20:57:46.003 | 20:57:52.308 | 2.822 | `3f9a653a58cb` / `3ed1da0b0bbf` |
| Vergleich | 20:58:14.300 | 20:58:16.386 | 20:58:27.282 | 2.557 | `84391e781281` / `b9c22e74db27` |

Die vollständige Startnachricht hatte 139 Bytes (`7b7edd8e9e0a`), die beiden Fortsetzungen je 133 Bytes (`446f19019c35`). Der Koordinator erhielt in allen drei Schritten exakt den Rücklauf des zugeordneten Prüfers. Beim ungesperrten Vergleich lag ein Zähldatensatz zwischen dem Werkzeugereignis und der Textausgabe. Die Prüfung lässt dazwischen nur solche Datensätze mit derselben Prüfer- und Schrittkennung zu.

## Nachprüfung und offener Umfang

Der [Offline-Auswerter](../../scripts/native-probes/lib/codex-review-trace.mjs) meldete für den Lauf mit Hook `delivery=matched`, `coordination=matched`, `control=blocked`, `isolation=unverified` und `authorizes=false`. Er kann die beim Start geladenen Anweisungen, die Sicherheit des Hosts oder die tatsächliche Installation des Plugins nicht aus Protokollen allein bestätigen.

Der echte Verlauf bestand die Prüfung. Zwölf veränderte Kopien wurden abgewiesen. Die [synthetische Regression](../../scripts/native-probes/codex-activation-matrix-test.mjs) enthält zusätzlich 22 negative Varianten zur Koordination und Sperre. Eine davon fand eine nach der Wiederaufnahme übersehene zusätzliche Nutzernachricht. Nach der Korrektur scheitert auch dieser Fall wie erwartet. Der Aufruf `npm run test:maintenance-contracts` im separaten Arbeitsverzeichnis des Kandidaten bestand alle 87 gezählten Tests ohne Auslassungen und die übrigen Vertragsprüfungen.

SCN-020 bleibt für den Paketbetrieb offen. Vor einer produktiven Übergabe sind die tatsächlich geladene AGDF-Version, die wirksame Sperre und die Eingaben im konkreten Host erneut zu prüfen. Bei unklarer Zustellung darf die Sitzung keine zweite Zuweisung auslösen. Zwei saubere Neustarts belegen diesen Fehlerfall noch nicht. Die [Anleitung zur Nachprüfung](../../scripts/native-probes/README.md) benötigt weder Zugangsdaten noch eine aktive Hook-Konfiguration.
