# Unabhängigkeit bei automatisch geladenem Kontext

Ein separater Agent kann schon beim Start das frühere Urteil kennen. Im [zweiten Claude-Auftrag](04-claude-code-verifikation.md) genügte der Hinweis auf eine positive Bewertung mit Einschränkungen und eine erfolgte Korrektur. Die erwartete Versionsnummer stand dort nicht. Die Offenlegung vor der ersten Aktion macht diese Grenze nachvollziehbar.

## Vor dem ersten Test

1. **Auftrag eingrenzen.** Die koordinierende Person nennt Regel, betroffenen Stand, zulässige Aktionen und Beteiligte. Bei einer Korrektur gehören die ursprünglichen Auslöser dazu. Frühere Urteile und Lösungsvorschläge bleiben außen vor.
2. **Tatsächlichen Startkontext prüfen.** Ein neuer Codex-Unteragent oder ein separater Claude-Code-Agent prüft, ob er am Gegenstand oder am entscheidenden Nachweis mitgewirkt hat. Er berücksichtigt auch automatisch eingeblendete Projekthinweise. Private Notizen werden weder gesucht noch kopiert.
3. **Prognose festhalten.** Vor der Einsicht in die Umsetzung die erwartete Wirkung aus der Anforderung ableiten. Vor dem nächsten entscheidenden Schritt den beobachteten Zustand damit vergleichen.
4. **Rückgabe bewerten.** Auftrag und Rückgabe einander zuordnen. Prüfstand und Eingaben vorher, nachher und bei der Auswertung abgleichen. Nur die tatsächlich beobachteten Wirkungen übernehmen.

## Falls ein Urteil schon bekannt ist

Die betroffene Aussage und die Art der Vorinformation genügen als Vermerk. Der Prüfer gibt die Lücke vor dem Test zurück. Wird die Vorinformation erst später erkannt, bleiben die Beobachtungen als solche erhalten. Eine passende, unbelastete frühere Prüfung kann ihre ursprüngliche Aussage weiter tragen. Fehlt für die aktuelle Aussage ein geeigneter Nachweis, bleibt genau diese offen. Eine automatische Wiederholung löst den Interessenkonflikt nicht.

Eine unbeteiligte Person kann nachträglich über die Verwendbarkeit einer Rückgabe entscheiden. Sie kann dem damaligen Prüfer das Vorwissen nicht nehmen. Die [gemeinsamen Regeln](../../../plugins/agdf/meta/contracts/quality.md#independent-verification-of-critical-changes) setzen hier auf Offenlegung und Prüfung durch den Koordinator. Eine technische Abschottung des Agentengedächtnisses ist damit nicht belegt.
