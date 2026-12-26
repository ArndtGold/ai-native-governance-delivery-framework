# Konsequenzen für Reviews und nächste Messung

## Was sich unmittelbar anwenden lässt

| Beobachtung | Kleinste sinnvolle Reaktion |
|---|---|
| Eine spätere erfolgreiche Aktion verdeckt den Fehler im vorherigen Schritt. | Bei kritischen Zustandsfolgen vor dem nächsten Schritt Prognose und Wirkung vergleichen. Eine Abweichung im Bericht behalten. |
| Ein direkter Funktionsaufruf weicht ab. | Den zugesagten Einstieg einmal prüfen. Eine eigenständige interne Garantie gesondert bewerten. |
| Ein früheres Urteil gelangt automatisch in den Auftrag. | Die betroffene Aussage offenhalten, bis dafür ein unbelasteter Nachweis vorliegt. |
| Ein Bericht fehlt. | Ausfall und Treffer getrennt zählen. Ergebnisfelder leer lassen. |
| Eine Formulierung behält ihren Sinn oder ein Link wird repariert. | Bedeutung oder Ziel prüfen und aufhören, sobald die Wirkung geklärt ist. |

Die unabhängige Prüfung gilt für kritische Änderungen, präventiv wie korrektiv. Für eine begrenzte Änderung genügt der kleinste aussagekräftige Nachweis. [Prüfauftrag](../../../plugins/agdf/skills/independent-verification/SKILL.md) und [Code Review](../../../plugins/agdf/skills/code-review/SKILL.md) teilen sich die Arbeit. Der Prüfer liefert Beobachtungen. Der Koordinator entscheidet, welche Aussage sie tragen.

Die [Prüffälle für die Rückgabe](../../../evals/cases/independent-verification.json) und die [Auswertung im Review](../../../evals/cases/code-review.json) arbeiten mit vorgegebenen Beobachtungen. Damit lässt sich prüfen, welche Handlungen und Entscheidungen erwartet werden. Die zeitliche Reihenfolge und der tatsächliche Startkontext müssen bei einer realen Beauftragung separat belegt werden.

## Gegenprobe zur Auswertung

Für den bestätigten öffentlichen Schutz verlangte die erste Fassung des Prüffalls Nacharbeit. Bei identischen Belegen und Handlungen akzeptierte die Auswertung `revise` und verwarf `pass`. Ursache war das gewählte Fallprofil. Der korrigierte Fall und die Routineprüfung verlangen nun `pass`. Der [Regressionstest](../../../packages/cli/scripts/skill-evals-test.js) variiert bei fünf Beispielen allein die Entscheidung.

Die unabhängige Gegenprobe zeigte eine weitere Grenze. Die [allgemeine Textauswertung](../../../evals/lib/skill-evals/artefact-quality.js) akzeptierte auch `Decision: no pass` als Treffer für `pass` und teils gleichzeitig `block` und `revise`. Die bestätigte Aussage beschränkt sich auf einzeln angegebene zulässige Werte. Als eigener Folgeschritt sollte die Auswertung genau eine eindeutige Entscheidung verlangen und Verneinungen sowie widersprüchliche Angaben zurückweisen.

## Vorschlag für eine weitere Messung

Vor einem erneuten Blindvergleich mehrere bisher zurückgehaltene Änderungen auswählen. Jeweils den fehlerhaften und den korrigierten Stand sowie Routineänderungen aufnehmen. Den Auswertungsschlüssel vorab festlegen, die Verfahren gegenüber den Auswertenden neutral benennen und die Auflösung außerhalb der Prüfkopie halten. Ein einmal veröffentlichter Fall ist künftig ein Regressionsfall.

- **Trefferquote** je vollständigem Bericht als gemeldete Referenzfälle geteilt durch vorab festgelegte Fälle ausweisen. Schwere Fälle, bloße Protokollbeobachtungen und verwandte Varianten separat zählen.
- **Fehlalarme** auf korrigierten Ständen und Routinefällen gegen die tatsächlich zugesagte Wirkung prüfen. Den Anteil unbegründeter Delegationen an Routinefällen erfassen.
- **Aufwand und Ausfälle** über abgeschlossene Berichte je Start, Zeit bis zur Rückgabe, Unteragenten, Wiederholungen und Störungen darstellen. Nur vollständig vergleichbare Blöcke direkt gegenüberstellen.

Für die Planung bietet sich der [vorhandene Codex-Vergleich](../../../evals/codex-review/README.md) an. Ein ausführbarer Benchmark, neue Schwellenwerte oder zusätzliche CI-Pflichten sind ein eigener möglicher Folgeauftrag. Diese Untersuchung liefert dafür noch keine belastbare Entscheidungsgrundlage.
