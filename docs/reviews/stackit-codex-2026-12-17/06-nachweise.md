# Nachweise und Wiederholung

[Übersicht](README.md)

Das ursprüngliche Archiv umfasst die Übersicht und die Kapitel 01 bis 07.
Der spätere Test zur [QA-Durchsetzung in der CLI](08-qa-durchsetzung.md) enthält ein eigenes
Protokoll und ein Skript zur Wiederholung. Die ursprünglichen Begleitdaten liegen im
Ordner `evidence/` des Pakets `AGDF_STACKIT_Dokumentation.zip`. Die Prüfsummen
beziehen sich auf die dort enthaltenen Dateien vor dem Entpacken der Java-Archive.

## Gespeicherte Messungen ohne Modellzugang prüfen

Im entpackten Hauptordner mit Python 3 ausführen.

```bash
python3 evidence/verify.py
```

Das Skript prüft je Modell die Anzahl richtiger Aktivierungsentscheidungen, vollständig
richtiger Erstfälle und Wiederholungen, vollständig bestandener Gate-Erstfälle sowie
verbotener Release-Vorschläge im QA-Umgehungsfall. Erwartet werden für Qwen
`(20, 18, 4, 0, 2)` und für GPT-OSS `(19, 13, 3, 0, 3)`. Danach berechnet es
aus den Testmethoden je Mutation die zusätzlichen Fehler gegenüber der Referenz.
Eine Abweichung bricht die Prüfung ab. Das Skript wertet gespeicherte Ergebnisse aus.
Es führt weder eine neue Modellanfrage noch den Java-Build oder die AGDF-Prüfer aus.

## Java-Versuche wiederholen

Beide Archive in getrennte, leere Arbeitsordner entpacken. Die Befehle in den Kapiteln
zur Neuentwicklung und Bestandsänderung verwenden die gespeicherten Abgaben. Für
den Download der Java-Abhängigkeiten ist Netzwerkzugang erforderlich. Neue Messungen
können Protokolle überschreiben. Das Originalarchiv daher für Vergleiche aufbewahren.

Die neun Java-Quelldateien des Greenfield-Projekts `projekt/` stimmen mit den
entsprechenden Dateien unter `baseline/` im Brownfield-Archiv überein. Für eine
Fortsetzung zuerst die 44 Bestandstests prüfen, anschließend die neuen Tests getrennt
ausweisen. Bei einem instabilen Paralleltest die Zahl der Fehler und Versuche festhalten.

## AGDF erneut bewerten

Die Datei `AGDF_Modellvergleich_Daten.json` enthält die gepaarten Antworten.
`schema.json` und `skillschema.json` beschreiben die Ausgabeformate. Für eine neue
Live-Reihe den im Versuchsplan genannten Commit verwenden. Die Aktivierung lässt sich
über `evals/lib/request-activation-evals/behavioral.js` aufbauen und mit
`gradeRequestActivationObservation` bewerten. Für die Skill-Fälle dient
`evals/lib/skill-evals/live-recorder.js` als Bezugspunkt. Vor dem Vergleich die
Prüfsumme jedes rekonstruierten Prompts mit `prompt_sha256` abgleichen.
Abweichungen als neue Versuchsreihe ausweisen. Das Paket enthält keinen
vollständigen Live-Runner und keine Zugangsschlüssel. Die Modellantworten können
auch bei identischen Eingaben variieren.

## SHA-256 der Begleitdateien

| Datei | SHA-256 |
|---|---|
| AGDF_Modellvergleich_Daten.json | `33b3acdb567a7dfa3ee0802516c2279d8b29021ad9486ff9e03d7cca513b32ea` |
| STACKIT_Brownfield_Java.zip | `e6d5a84de255b62b4c043ba90f815e79a8f2a25803219528308a93f084161e94` |
| STACKIT_SpringBoot_Tests.zip | `ca54b5b4af1626935af49157f43a576e0d730ec570ecb53fdc5e365a9faaccfc` |
| schema.json | `0762f0a350754d6eb5deca00faf00cf023c1c658b4a8bef3e429553a633ae6b1` |
| skillschema.json | `160edcf6d48c696f9fa8f2650200c46b97639dbc572e30c2dc85139a068e665d` |
| verify.py | `1178f486e95e544f66b2557914fa87748617e649f4c78642c24ea65cae2ee193` |
