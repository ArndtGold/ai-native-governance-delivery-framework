# Claude Code und die Abgrenzung von H-014

[SCN-014 im Testplan](https://github.com/ArndtGold/ai-native-governance-delivery-framework/blob/3d83a285b583250d4bd4b2cb859f63a4145fbc6a/.agdf/control/runs/run-6bfe6b00-a185-4d8f-9dc7-9da5a2f5dd25/documents/TP.md#L115) verlangt eine eigenständige native Ausführung von Fall C mit zugeordnetem Paket, stabilen Eingaben und Nachweis der Anzeige und des gespeicherten Belegs. Die Frage ist enger als die im [Blindtest](02-blindtest-codex.md). Der Auslöser ist hier vorgegeben.

**Der erste Claude-Lauf erfüllt die Anforderung für den historischen Fall C.** Die Bewertung stützt sich auf die [beiden dokumentierten Rückgaben und den Abgleich des Koordinators](https://github.com/ArndtGold/ai-native-governance-delivery-framework/blob/3d83a285b583250d4bd4b2cb859f63a4145fbc6a/.agdf/control/runs/run-6bfe6b00-a185-4d8f-9dc7-9da5a2f5dd25/documents/CD_TESTS.md#L44-L70). Die privaten Hostprotokolle wurden für diese Auswertung nicht erneut eingesehen.

| Merkmal | Q034-CLAUDE-C | Q034-CLAUDE-C2 |
|---|---|---|
| Datum und Host | 25.12.2026 · Claude Code 2.1.355 | 26.12.2026 · Claude Code 2.1.358 |
| Anweisungen | `2b30cc57` | `aea4bf15` |
| Geprüfter Produktstand | `781a8732` mit demselben ergänzten Test wie bei [Codex](https://github.com/ArndtGold/ai-native-governance-delivery-framework/blob/3d83a285b583250d4bd4b2cb859f63a4145fbc6a/.agdf/control/runs/run-6bfe6b00-a185-4d8f-9dc7-9da5a2f5dd25/documents/CD_TESTS.md#L29-L43) | `aea4bf15` mit dem enthaltenen Test |
| Dateivergleich vor und nach dem Auftrag | 2.218 unverändert | 19.267 unverändert |
| Frühere Bewertung vor der Prognose | Keine bekannt | Frühere positive Bewertung mit Einschränkungen und Hinweis auf eine Korrektur |
| Beteiligung des Koordinators an der geprüften Änderung | Keine | Autor der Korrektur |
| Verwendbarer Nachweis | Eigenständige native Prüfung für SCN-014 | Ergänzende Verhaltensbeobachtung auf dem späteren Stand |

Beide Aufträge liefen über das native Werkzeug `Agent` unter Windows 11 mit Node 22.22.3. Jeweils ein benannter Test lief einmal erfolgreich, ohne Überspringen oder Wiederholung. Vor der Einsicht erwarteten die Prüfer die Folge 2, 3, 4 und einen Beleg für 4. Beim ersten Lauf liegt der genaue Wortlaut nur in der Rückgabe vor.

Der Test erfasste den ausgelieferten Titel mit Fassung 4, die wiederholt ausgegebene Nummer 4 und die Freigabe für 4. Die erneut gelesene Historie enthielt genau einen passenden Ersatzbeleg zur Freigabe mit derselben Präsentations-ID und Fassung 4. Die eingebaute Siegelprüfung bestand. Der benannte Testabschnitt blieb gleich, obwohl sich die gesamte Testdatei änderte.

## Entscheidung und Grenzen

H-014 lässt sich allein mit dem ersten Auftrag schließen. C2 bleibt als Beobachtung erhalten. Eine genauere Prognose im zweiten Auftrag kann das vorher geladene Urteil nicht ausgleichen. Die [spätere Korrektur](https://github.com/ArndtGold/ai-native-governance-delivery-framework/blob/3d83a285b583250d4bd4b2cb859f63a4145fbc6a/.agdf/control/runs/run-6bfe6b00-a185-4d8f-9dc7-9da5a2f5dd25/documents/CD_TESTS.md#L68-L70) hat eigene Nachweise.

Die Läufe belegen ausgelieferten Text, keine Darstellung in einem Chatfenster. Sie belegen weder automatische Erkennung über das Werkzeug `Skill` noch die Ausführung der inzwischen präzisierten Anweisungen in Claude Code. Die historische Qualifikation bleibt an die damaligen Eingaben gebunden.
