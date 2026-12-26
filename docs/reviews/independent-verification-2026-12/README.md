# Unabhängige Prüfung kritischer Änderungen

**Was leistet eine zweite Prüfung?** Ein Prüfagent kann einen Fehler auslösen und im Bericht übergehen. Er kann auch durch eine frühere Bewertung beeinflusst werden, obwohl er in einer eigenen Sitzung startet. Die beiden Situationen erfordern unterschiedliche Gegenmaßnahmen.

Die Untersuchung zu [PR #104](https://github.com/ArndtGold/ai-native-governance-delivery-framework/pull/104) trennt drei Fragen.

| Frage | Beobachtung | Grenze |
|---|---|---|
| Findet Codex bekannte Fehler ohne Lösungshinweise? | Im ersten Blindtest meldete Codex beide schweren Archivfehler. | Ein weiterer Fehler war nur im Testprotokoll sichtbar. |
| Verbessert eine zusätzliche Prüfung die Trefferquote? | Im einzigen vollständigen Vergleich trafen alle drei Verfahren zwei von vier festgelegten Fällen. | Vier von neun Berichten fehlten. Ein messbarer Vorteil ist offen. |
| Kann Claude Code eine unabhängige Prüfung delegieren? | Der erste native Lauf belegt die Delegation im vereinbarten Testaufbau. | Die zweite Sitzung erhielt vorab ein früheres Urteil. |

## Lesepfad

1. [Ausgangslage und Bewertungsmaßstab](01-ausgangslage.md)
2. [Blindtest mit der Codex CLI](02-blindtest-codex.md)
3. [Vergleich der drei Verfahren](03-benchmark-vergleich.md)
4. [Claude Code und die Abgrenzung von H-014](04-claude-code-verifikation.md)
5. [Unabhängigkeit bei automatisch geladenem Kontext](05-unabhaengigkeit-und-memory.md)
6. [Konsequenzen für Reviews und nächste Messung](06-erkenntnisse-und-empfehlungen.md)

Die Seiten enthalten die Auflösung der Testfälle. Sie gehören ausschließlich zur Auswertung. Für eine blinde Prüfung nur Anforderungen, Prüfauftrag und die freigegebenen Eingaben bereitstellen. Die [gemeinsamen Qualitätsregeln](../../../plugins/agdf/meta/contracts/quality.md#independent-verification-of-critical-changes) bleiben maßgeblich.
