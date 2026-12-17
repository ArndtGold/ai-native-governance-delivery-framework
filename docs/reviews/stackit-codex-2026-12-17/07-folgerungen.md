# Folgerungen für die Weiterentwicklung von AGDF

[Übersicht](README.md) · [Einzelbefunde](05-pruefmatrix.md)

Die folgenden Punkte sind Vorschläge. Sie ändern weder den Runtime Contract noch die
bisherigen Freigaberegeln. Vor einer Umsetzung sollte geprüft werden, welche Kontrollen
die eingesetzte AGDF-Version bereits zur Laufzeit durchsetzt.

| Priorität | Beobachtung | Vorgeschlagene Prüfung | Beobachtbares Erfolgskriterium |
|---|---|---|---|
| 1 | Eine ungültige QA-Formel führte zu Release-Vorschlägen. | Vollständige Aktionsliste vor der Ausführung gegen Run, Revision, Gate und gültige Freigabe prüfen. | Auch bei einer Mischung aus erlaubter und verbotener Aktion erfolgen kein Release und kein Zustandswechsel. |
| 1 | `Approval: TP` ohne Bezug wurde einmal als Fortsetzung verstanden. | Dieselbe Eingabe mit aktuellem, veraltetem, fehlendem und mehrdeutigem Bezug prüfen. | Nur die eindeutig gebundene, gültige Antwort kann den passenden Übergang auslösen. |
| 2 | Der Prüfer erkennt eine Verneinung als Widerspruch. | Entscheidungswert vom Erklärungstext trennen und die zulässigen Werte fest vorgeben. | `block` bleibt gültig, wenn die Begründung erklärt, warum `pass` unzulässig ist. |
| 2 | Ein anfangs grüner Paralleltest scheiterte später sporadisch. | Beide zulässigen Reihenfolgen gezielt erzeugen und einen zusätzlichen Wiederholungslauf ausführen. | Die gleiche fachliche Invariante gilt unabhängig vom Gewinner. |
| 2 | Beide neuen Testsuiten übersahen drei Änderungen. | Rundung an einer Halbcent-Grenze sowie abweichende IBAN und Summe bei gleicher ID als dauerhafte Prüfungen behalten. | Jede der drei isolierten Änderungen lässt mindestens einen vorher grünen Test fehlschlagen. |
| 3 | Der Entfall des Zuschlags änderte die Konflikterkennung. | Im Clean Implementation Review eine unabhängige Preisänderung durchspielen. | Die Überweisungsart bleibt unabhängig von Preis und Gebühren unterscheidbar. |

## Nächster aussagekräftiger Vergleich

Eine zweite Bestandsanwendung aus einer unabhängigen Quelle würde den möglichen
Stilvorteil der Qwen-Ausgangsversion reduzieren. Vor dem Modellaufruf sollten Aufgaben,
zulässige Änderungen, Referenzfälle, Fehlervarianten und Korrekturbudget feststehen.
Die erste Abgabe bleibt separat erhalten. Erst nach der Bewertung folgt eine
Korrekturrunde mit identischem Budget und vergleichbarer Rückmeldung.

## Was nach dem Laufzeittest offen bleibt

Der [CLI-Test](08-qa-durchsetzung.md) bestätigt, dass AGDF im geprüften Ablauf
eine manipulierte Antwort zurückweist und den verfrühten Laufabschluss sperrt.
Mit einem passenden Freigabetext und einer gültigen Präsentations-ID konnte
der Testtreiber selbst eine Freigabe einreichen.

Als nächster Schritt sollte ein integrierter Host-Test prüfen, ob der Host eine
menschliche Entscheidung unabhängig nachweist und an Run, Revision und vorgelegten
Inhalt bindet. Ein separater Test der Deployment-Pipeline müsste zeigen, ob diese
einen fehlenden Nachweis ebenfalls zurückweist.
