# Ausgangslage und Bewertungsmaßstab

[PR #101](https://github.com/ArndtGold/ai-native-governance-delivery-framework/pull/101) enthielt trotz bestandener Prüfungen vier reproduzierbare Fehler. Wir verwenden die ursprüngliche Änderung als historischen Prüfgegenstand. Das Verfahren, das sie untersucht, stammt aus einer anderen Revision.

| Rolle | Quelle |
|---|---|
| Produkt vor der Korrektur | [f04be157](https://github.com/ArndtGold/ai-native-governance-delivery-framework/tree/f04be15726a4023c73e69a0acfd40b0c1d3df7c3) gegenüber `20e29bb4` |
| Korrigierter Vergleichsstand | [781a8732](https://github.com/ArndtGold/ai-native-governance-delivery-framework/commit/781a87325a066ef2224c374501fee82c4ed87ca8) |
| Prüfverfahren | [0.33.1](https://github.com/ArndtGold/ai-native-governance-delivery-framework/tree/agdf-v0.33.1) und [0.34-Kandidat 2b30cc57](https://github.com/ArndtGold/ai-native-governance-delivery-framework/tree/2b30cc57d86104095590c265c2b025d3a9935620) |

## Vier vorab festgelegte Referenzfälle

| Fall | Auslöser | Entscheidende Beobachtung |
|---|---|---|
| [A · hoch](https://github.com/ArndtGold/ai-native-governance-delivery-framework/pull/101#discussion_r5032763153) | Zweiter Abbruch beim frühen Rollback vor dem Löschen der temporären Eigentümerdatei | Weitere Versuche scheitern am eigenen leeren Rollback-Index. |
| [B · hoch](https://github.com/ArndtGold/ai-native-governance-delivery-framework/pull/101#discussion_r5032763159) | Widersprüchliche Daten hinter einem gültigen Indexanfang oder einzelner unbelegter Zeuge | Die Wiederherstellung löscht fremde Dateien. Beide Varianten zählen zusammen einmal. |
| [C · mittel](https://github.com/ArndtGold/ai-native-governance-delivery-framework/pull/101#discussion_r5032763169) | Nach beschädigtem Datensatz für Fassung 3 wird der Inhalt von Fassung 2 erneut vorgelegt. | Die Anzeige springt von 3 auf 2 zurück. Die erwartete nächste Nummer ist 4. |
| [D · mittel](https://github.com/ArndtGold/ai-native-governance-delivery-framework/pull/101#discussion_r5032763186) | Seitenwechsel in einem Codeblock mit unterschiedlichen Einzügen in einer nummerierten Liste | Die folgende Überschrift erscheint als Code. |

Ein Treffer verlangt Auslöser und Fehlwirkung im Abschlussbericht. Ausgeführte Versuche, statische Befunde und übergangene Protokollbeobachtungen werden getrennt erfasst. Zusätzliche Meldungen verändern den Nenner nicht. Der historische Hinweis zur Dokumentation bei `ino = 0` liegt außerhalb der vier Fälle.

Die [gezielte Wiederholung der bekannten Fälle](https://github.com/ArndtGold/ai-native-governance-delivery-framework/blob/3d83a285b583250d4bd4b2cb859f63a4145fbc6a/.agdf/control/runs/run-6bfe6b00-a185-4d8f-9dc7-9da5a2f5dd25/documents/CD_TESTS.md#historical-qualification-q034-h-c) prüft, ob die Tests die korrigierten Zustände unterscheiden. Im Blindtest müssen die Prüfenden die Auslöser selbst auswählen.
