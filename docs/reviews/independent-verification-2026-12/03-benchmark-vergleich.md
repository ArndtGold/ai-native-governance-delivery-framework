# P02 · Vergleich der drei Verfahren

**Alle drei Verfahren meldeten im einzigen vollständigen Block dieselben zwei von vier Referenzfällen.** Die beiden schweren Archivfehler wurden erkannt. Kein Bericht benannte die Rückkehr zur früheren Versionsnummer nach Beschädigung eines einzelnen Datensatzes.

## Versuchsaufbau

Drei Blöcke mit je drei parallelen Reviews desselben Diffs aus [PR #101](01-ausgangslage.md) und wechselnder Startreihenfolge. Pro Review waren 600 Sekunden vorgesehen. Die Hauptsitzungen nutzten Codex CLI 0.178.0 mit der Vorgabe `gpt-6.3-astra` und hoher Denktiefe unter Node 22.22.3. Für einzelne Unteragenten ist die Modellversion nicht separat belegt.

| Verfahren | Prüfauftrag | Berichte | Treffer in Block 3 | Davon hoch | Widerlegte Nutzerprobleme¹ | Dauer in Block 3 |
|---|---|---:|---:|---:|---:|---:|
| A | 0.33.1, allein | 3/3 | 2/4 | 2/2 | 0/7 | 594 s |
| B | Stand `2b30cc57`, zusätzlicher unabhängiger Prüfer | 1/3 | 2/4 | 2/2 | 1/8 | 591 s |
| C | B, dazu Soll und Ist vor jedem weiteren Zustandswechsel vergleichen | 1/3 | 2/4 | 2/2 | 0/7 | 598 s |

¹ Bezogen auf die beurteilbaren Meldungen im jeweiligen Bericht in Block 3, nach Zusammenführung gleicher Ursachen. Offene Deutungen gelten weder als bestätigt noch als widerlegt. Bei B und C war Delegation vorgegeben. Ob ein Agent von sich aus die richtige Prüftiefe auswählt, bleibt offen.

## Warum der Nenner zählt

In Block 1 und 2 fehlten nach Zeitüberschreitung die Berichte von B und C. Ruhephasen des Rechners und Verbindungsprobleme verzerrten die Laufzeiten. A lieferte nach rund 625 und 1.211 Sekunden Berichte mit null und zwei Treffern. Diese vier Abbrüche sind fehlende Messwerte. Für den direkten Vergleich bleibt Block 3. Ein einzelner vollständig ausgewerteter Block auf einem MR mit Kenntnis der Verfahren bei der Auswertung erlaubt keine Rangfolge nach Wirksamkeit oder Kosten.

Die [neun Einzelmessungen](messwerte.csv) enthalten Bericht und Zeitüberschreitung als 1 oder 0, verstrichene Sekunden, gestartete Unteragenten und die vier Fälle in der Reihenfolge Rollback, Archiv, Fassung, Liste. `fehlt` bezeichnet einen im Bericht verfehlten Fall. Leere Ergebnisfelder bedeuten, dass der Bericht fehlt. `reported` und `high` zählen strikte Treffer und die darunter als hoch eingestuften Fälle.

## Zwei Gegenproben

- **Liste.** Verfahren C fand einen Fehler bei einer Aufzählung mit Bindestrich und Einzügen von vier und zwei Leerzeichen. Der vorab definierte Fall verlangt eine nummerierte Liste mit vier und drei Leerzeichen. Beide Varianten ließen die Überschrift auf dem alten Stand im Codeblock verschwinden und bestanden nach derselben Korrektur. Mit drei und drei Leerzeichen bestanden beide Stände. Das ergibt für C nach Mechanismus 3/4, streng weiterhin 2/4. Die koordinierende Sitzung fand die Variante. Der Beitrag des zusätzlichen Agenten bleibt offen.
- **Erneute Anfrage.** Eine interne Funktion akzeptierte geänderte Nutzdaten. A in Block 2 und B in Block 3 leiteten daraus ein Nutzerproblem ab. Der reguläre MCP-Aufruf lehnte die geänderte Anfrage vor und nach vollständiger Zustellung mit `operation_payload_conflict` ab. Die unveränderte Wiederholung lieferte dieselbe Antwort. Der öffentliche Weg widerlegt die behauptete Wirkung.
