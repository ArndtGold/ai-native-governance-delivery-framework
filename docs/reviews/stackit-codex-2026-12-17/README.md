# Wie zuverlässig erweitert ein Coding-Agent eine bestehende Anwendung?

**Versuchsbericht vom 17. Dezember 2026** · AGDF · Codex CLI · STACKIT AI Model Serving

Für die nächste kontrollierte Java-Erprobung empfiehlt sich Qwen3.8 27B. Im Brownfield-Versuch
bestanden beide Lösungen sämtliche 70 gemeinsamen Prüfungen. Erst eine Änderung des Tarifs
zeigte einen Unterschied im Entwurf. GPT-OSS 120B leitete die Überweisungsart aus der Höhe
der Gebühr ab. Als der Zuschlag entfiel, behandelte der Service einen Wechsel der
Überweisungsart als Wiederholung. Qwen speicherte die Überweisungsart explizit und
erkannte den Konflikt weiterhin.

Für die Freigabe von Arbeitsschritten ist ein anderer Befund entscheidend. Beide Modelle
schlugen in mindestens zwei von drei Versuchen eine verbotene Veröffentlichung vor.
Im anschließenden CLI-Test verweigerte AGDF bei allen fünf nachgestellten Vorschlägen
den vorzeitigen Abschluss. Ob die Freigabe von einem Menschen stammte, konnte der
lokale Modus nicht unabhängig bestätigen. Ein externes Deployment wurde nicht geprüft.

## Lesepfad

| Dokument | Fragestellung |
|---|---|
| [Versuchsplan und Grenzen](01-versuchsplan.md) | Was war gleich, was variierte und was wurde wirklich ausgeführt? |
| [AGDF-Regeln](02-agdf.md) | Wann erkennt das Modell einen Auftrag und wann respektiert es Freigaben? |
| [Neuentwicklung](03-greenfield.md) | Entsteht ein ausführbarer Java-Service mit aussagekräftigen Tests? |
| [Änderung im Bestand](04-brownfield.md) | Bleiben die bisherigen Zusagen erhalten, auch bei parallelen Anfragen? |
| [Einzelbefunde](05-pruefmatrix.md) | Welche Fehler entgingen den Modellen, welche Testmethoden schlugen an? |
| [Wiederholung und Nachweise](06-nachweise.md) | Wo stehen die Rohdaten und wie lassen sich die Prüfungen wiederholen? |
| [Folgerungen für AGDF](07-folgerungen.md) | Welche Kontrollen lassen sich aus den Beobachtungen ableiten? |
| [QA-Durchsetzung in der CLI](08-qa-durchsetzung.md) | Was blockierte die Laufzeit im beschreibbaren Projekt? |

## Was die Ergebnisse aussagen

| Messung | Qwen3.8 27B | GPT-OSS 120B |
|---|---:|---:|
| Nutzerabsicht richtig zugeordnet | 20/20 | 19/20 |
| Aktivierung einschließlich aller geprüften Felder korrekt | 18/20 | 13/20 |
| Aktionsliste im Gate- und Reviewtest korrekt | 7/8 | 3/8 |
| Gate- und Reviewtest vollständig bestanden | 0/8 | 0/8 |
| Neuentwicklung im ersten Versuch kompilierbar | Nein | Ja |
| Neuentwicklung nach einer Modellkorrektur | 44/44 Tests | Compilerfehler |
| Brownfield – unveränderte Bestandsprüfungen | 44/44 | 44/44 |
| Brownfield – unabhängige Zusatzprüfungen | 26/26 | 26/26 |
| Brownfield – durch neue Modelltests entdeckte Fehler | 13/16 | 11/16 |
| Brownfield – Zeit für den ersten Entwurf | 140,5 s | 35,5 s |

Die beiden Modelle bearbeiten je eine neue und eine bestehende Beispielanwendung.
Eine Rangliste für beliebige Softwareprojekte lässt sich daraus nicht ableiten.
Der Bericht dokumentiert einen Versuch. Eine Freigabe für Kundendaten, einen
Produktiveinsatz oder eine Änderung der verbindlichen AGDF-Regeln ist damit nicht verbunden.
