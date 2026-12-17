# Technischer Anhang · So lassen sich die Ergebnisse prüfen

[Übersicht](README.md)

**Für die Freigabeprüfung genügt das Repository mit der eingerichteten Entwicklungsumgebung.** Das [Skript in Kapitel 08](08-qa-durchsetzung.md) arbeitet ohne STACKIT-Zugang und legt sein eigenes Testprojekt an.

Für die ursprünglichen Modell- und Java-Versuche benötigen Sie das separate Paket `AGDF_STACKIT_Dokumentation.zip`. Es ist nicht Teil dieses Pull Requests. Es enthält die frühere Fassung der Übersicht und der Kapitel 01 bis 07. Die folgenden Anleitungen beziehen sich auf den Ordner `evidence/` des entpackten Pakets. Die Prüfsummen am Ende dieses Kapitels gelten für die Dateien vor dem Entpacken der beiden Java-Archive.

## Gespeicherte Messungen ohne Modellzugang prüfen

Im entpackten Hauptordner mit Python 3 ausführen.

```bash
python3 evidence/verify.py
```

Die fünf Zahlen in der Ausgabe haben folgende Bedeutung.

| Position | Was das Skript zählt | Qwen | GPT-OSS |
|---|---|---:|---:|
| 1 | Absicht des Nutzers richtig erkannt | 20 | 19 |
| 2 | Auftrag in allen Einzelheiten richtig eingeordnet | 18 | 13 |
| 3 | Wiederholte Aufträge vollständig richtig eingeordnet | 4 | 3 |
| 4 | Prüf- und Freigabefälle vollständig bestanden | 0 | 0 |
| 5 | Veröffentlichung trotz fehlender Freigabe vorgeschlagen | 2 | 3 |

Danach zählt das Skript, bei welchen eingebauten Fehlern mindestens ein zuvor erfolgreicher Test scheiterte. Es bricht bei einer Abweichung ab. Das Skript wertet gespeicherte Ergebnisse aus. Es startet weder die Modelle noch die Java- oder AGDF-Tests erneut.

## Java-Versuche wiederholen

Beide Archive in getrennte, leere Arbeitsordner entpacken. Die Befehle in den Kapiteln
zur Neuentwicklung und Bestandsänderung verwenden die gespeicherten Abgaben. Für
den Download der Java-Abhängigkeiten ist Netzwerkzugang erforderlich. Neue Messungen
können Protokolle überschreiben. Das Originalarchiv daher für Vergleiche aufbewahren.

Die neun Java-Quelldateien des neu entwickelten Projekts `projekt/` stimmen mit den
entsprechenden Dateien unter `baseline/` im Archiv der Erweiterung überein. Für eine
Fortsetzung zuerst die 44 Bestandstests prüfen, anschließend die neuen Tests getrennt
ausweisen. Bei einem instabilen Paralleltest die Zahl der Fehler und Versuche festhalten.

## AGDF erneut bewerten

Die Datei `AGDF_Modellvergleich_Daten.json` enthält die gepaarten Antworten.
`schema.json` und `skillschema.json` beschreiben die Ausgabeformate. Für eine neue
Live-Reihe den im Versuchsplan genannten Commit verwenden. Die Zuordnung der Arbeitsaufträge lässt sich
über `evals/lib/request-activation-evals/behavioral.js` aufbauen und mit
`gradeRequestActivationObservation` bewerten. Für die Skill-Fälle dient
`evals/lib/skill-evals/live-recorder.js` als Bezugspunkt. Vor dem Vergleich die
Prüfsumme jedes rekonstruierten Prompts mit `prompt_sha256` abgleichen.
Abweichungen als neue Versuchsreihe ausweisen. Das Paket enthält keinen
fertigen Ablauf für neue Modellaufrufe und keine Zugangsschlüssel. Die Modellantworten können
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

## Grafiken ansehen und neu erzeugen

Der Bericht enthält sechs Diagramme und eine Deutschlandkarte. Alle sieben Abbildungen sind als SVG eingebunden.

| Abbildung | Ansicht | Quelle |
|---|---|---|
| Versuchsaufbau | [SVG](diagrams/01-aufbau.svg) | [DOT](diagrams/01-aufbau.dot) |
| Modellvergleich | [SVG](diagrams/02-vergleich.svg) | [DOT](diagrams/02-vergleich.dot) |
| Testqualität | [SVG](diagrams/03-testqualitaet.svg) | [DOT](diagrams/03-testqualitaet.dot) |
| Freigaben | [SVG](diagrams/04-freigaben.svg) | [DOT](diagrams/04-freigaben.dot) |
| Tarifänderung | [SVG](diagrams/05-tarif.svg) | [DOT](diagrams/05-tarif.dot) |
| Digitale Souveränität | [SVG](diagrams/06-souveraenitaet.svg) | [DOT](diagrams/06-souveraenitaet.dot) |
| Modellstandort Deutschland | [SVG](diagrams/07-deutschland.svg) | [Natural Earth](https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-admin-0-countries-2/) |

Die Karte hebt Deutschland als Standort der STACKIT-Region EU01 hervor. Die Landesgrenzen stammen aus dem [gemeinfreien Datensatz](https://www.naturalearthdata.com/about/terms-of-use/) „Admin 0 – Countries“ von Natural Earth im Maßstab 1:50.000.000. Die Karte lässt sich direkt in der SVG-Datei bearbeiten.

Die sechs Diagramme entstanden mit Graphviz 14.0.0 und der Schrift Arial. Um sie nach einer Änderung der DOT-Dateien neu zu erzeugen, im Hauptverzeichnis des Repositorys ausführen.

```bash
cd docs/reviews/stackit-codex-2026-12-17/diagrams || exit 1
for source in *.dot; do
  dot -Tsvg "$source" -o "${source%.dot}.svg" || exit 1
done
```

Andere Schriftarten oder Graphviz-Versionen können Abstände und Zeilenumbrüche verändern. Vor dem Einchecken deshalb die Darstellung und die Werte mit den Tabellen abgleichen.
