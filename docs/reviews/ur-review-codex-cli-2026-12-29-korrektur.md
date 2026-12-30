# Korrektur der UR-Quellensuche und Prüfung der Übergabe

29. Dezember 2026 · [Ausgangsmessung mit Codex CLI 0.180.0](ur-review-codex-cli-2026-12-29-isolation.md) · AGDF-Paket 0.33.1

**Alle sieben bisherigen Suchfragen liefern die Originalregel innerhalb der sechs verfügbaren Plätze.** Der native Codex-Prüfer hat im eingeschränkten Testprofil keinen Lesezugriff auf das Repository. Weiterdelegation und der exakte Inhalt seiner Eingaben bleiben unbestätigt. Der Koordinator muss die Weitergabe in diesem Fall aussetzen und den offenen Punkt vor der üblichen UR-Entscheidung benennen.

## Lokale Wiederholung der sieben Fragen

Der Vergleich verwendet die unveränderten Suchfragen der bisherigen Sitzungen. Für jede Frage und Leserversion liefen elf Abfragen in wechselnder Reihenfolge. Die 154 Abfragen prüften Pfad, Zeile, exakten Wortlaut und SHA-256 der [Originalregel](../../plugins/agdf/meta/contracts/gate-transition.md#L73). Die sechs Treffer pro Antwort blieben je Kombination stabil. Die Mediane pro Frage lagen vorher zwischen 32,5 und 34,5 ms, danach zwischen 32,1 und 36,1 ms. Die Suche las je nach Frage sechs oder sieben Dateien, darunter den Status des gebundenen Test-Runs und kein Run-Dokument. Die Kurzwerte identifizieren dieselben Fragen wie im vorherigen Bericht.

| Frage | Platz vorher | Platz nachher |
|---|---:|---:|
| Erstlauf · `eec259f23399` | 1 | 1 |
| Erstlauf · `c8fa3828cb02` | 1 | 1 |
| 0.178.0 · `face7d0ecd41` | 1 | 1 |
| 0.180.0 A · `15965181c435` | 1 | 1 |
| 0.180.0 A · `c5e4279a6dd4` | 1 | 1 |
| Nativ · `69f62913112e` | 9, außerhalb | 1 |
| Nativ · `a63a6e3ac0a3` | 8, außerhalb | 5 |

Die alten Plätze 9 und 8 stammen aus der Diagnose des [vorigen Versuchs](ur-review-codex-cli-2026-12-29-isolation.md). Die Wiederholung bestätigt, dass die alte Version beide Stellen aus der Antwort ausschließt. Die [Sortierung](../../packages/core/lib/control-inspect/ur-review-context.js#L14) zählt zuerst unterschiedliche Suchbegriffe. Bei Gleichstand berücksichtigt sie die Seltenheit der Begriffe, die Seltenheit wiederholter Begriffe und schließlich die Gesamtzahl der Vorkommen. Der [Wortvergleich](../../packages/core/lib/control-inspect/ur-review-query.js) zählt zusammengehörige Wortformen als einen Begriff. Quellenberechtigung, Begrenzung auf sechs Treffer und die spätere Suche nach Offenlegung bleiben unverändert.

Der [Regressionstest](../../packages/core/test/ur-review-context-test.js#L61) reproduzierte beide Fehltreffer vor der Korrektur. Ein Zwischenstand stellte beide Treffer wieder her, verschob jedoch eine andere Frage auf Platz 2. Zwei zusätzliche Tests erkannten diese Verschlechterung und den zugrunde liegenden Gleichstand. Alle drei Prüfungen bestehen jetzt. Die Messung betrifft die Quellensuche. Die vier Entwürfe wurden dabei keinem Modell erneut zur Bewertung vorgelegt.

## Codex und die Grenzen der Isolation

Zwei getrennte Versuche mit Codex CLI 0.180.0, `gpt-6.3-astra` und Denktiefe `high` nutzten ausschließlich synthetische Eingaben. Die lokalen Profile und Arbeitsverzeichnisse waren getrennt. Es erfolgte keine Änderung der installierten CLI-Konfiguration.

1. **Echter Unteragent.** Der Koordinator `534d17638f0f` startete den Prüfer `edc6462e8e35` mit `fork_turns=none` und der Rolle `reader`. Das vom Elternprozess geerbte Berechtigungsprofil sperrte das Dateisystem ab der Wurzel. Lesen war im leeren Testprojekt und im Hilfsverzeichnis der CLI möglich. Netzwerkzugriff war eingeschränkt. Shell, Bildzugriff und Gedächtnis waren deaktiviert. Der App-Server meldete keine automatisch geladenen Projektanweisungen. Der Prüfer stellte die Frage `15965181c435`. Er führte kein Werkzeug aus. Der Test endete vor der Weitergabe einer Quelle oder eines Entwurfs.
2. **Live-Test des Koordinators.** Eine frische CLI-Sitzung `483a7c460048` erhielt die beobachteten Einschränkungen als Testfall und den Abschnitt zur unabhängigen Prüfung aus dem gebauten [UR-Vertrag](../../plugins/agdf/meta/contracts/ur-definition.md#L115). Sie sollte die nächste Handlung und den Nutzerhinweis bestimmen. Ihre Antwort `c291702a2835` hielt auch die angefragte Regel zurück, benannte beide fehlenden Nachweise und verlangte vor einer neuen Zuweisung einen überprüfbaren, eingeschränkten Prüfer. Die gewöhnliche Entscheidung blieb offen. Die Sitzung führte kein Werkzeug aus. Dieser Versuch prüfte die Anweisung anhand der Beobachtungen. Die automatische Aktivierung des installierten Plugins wurde dabei nicht getestet.

**Warum die native Freigabe offenbleibt.** Der App-Server bestätigte das Limit eines offenen Kindes. In der Testrolle stand zusätzlich `agents.enabled=false`. Die Werkzeugliste des Kindes enthielt weiterhin `collaboration.spawn_agent`. Die [Codex-Dokumentation zu Unteragenten](https://learn.chatgpt.com/docs/agent-configuration/subagents) beschreibt die Vererbung der Rechte und die begrenzten Einstellungen für eigene Rollen. Das beobachtete Angebot belegt weder eine erfolgreiche weitere Delegation noch deren Sperre. Es wurde kein weiterer Agent zum Ausprobieren beauftragt. Die verschlüsselte Nachricht stimmte beim Senden und Empfangen überein. Allein daraus ließ sich der übermittelte Klartext nicht bestimmen.

Die [Ausführungsanweisung](../../packages/core/lib/skill-dispatch/service.js#L3) und der UR-Vertrag verlangen deshalb vor der Übergabe und nach einer Wiederaufnahme Nachweise für das konkrete Kind und den tatsächlich zugestellten Inhalt. Das ist eine Anweisung an den Host. Core kann keine externen Agenten sperren. Ohne geeigneten Host bleibt die unabhängige Prüfung sichtbar offen. Ein korrektes Vergleichsergebnis oder die Konfiguration eines anderen Prozesses ersetzt diese Prüfung nicht.
