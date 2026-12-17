# Digitale Souveränität in der Softwareentwicklung mit KI

**Ein Praxisversuch mit STACKIT, OpenAI Codex und AGDF · 17. Dezember 2026**

Kann ein Projektteam das KI-Modell wechseln und dabei dieselben Regeln für Qualität und Freigaben durchsetzen? Wir haben diese Frage an einer simulierten Bankanwendung untersucht. Zwei Modelle sollten einen Überweisungsdienst entwickeln und ihn anschließend um Echtzeitüberweisungen erweitern.

**Für einen weiteren, begrenzten Pilotversuch empfehlen wir Qwen.** Seine neuen Tests entdeckten mehr der eingebauten Fehler. GPT-OSS lieferte den ersten Entwurf der Erweiterung deutlich schneller. Bei beiden Modellen braucht das Projektteam unabhängige Tests und eine klare Zuständigkeit für Freigaben.

![Beide Lösungen bestanden 70 von 70 Prüfungen. Qwens Tests erkannten 13 von 16 Fehlern, die von GPT-OSS 11. GPT-OSS lieferte die Erweiterung in 35,5 statt 140,5 Sekunden.](diagrams/02-vergleich.svg)

## Was die Projektleitung wissen sollte

| Frage | Beobachtung | Bedeutung für das Projekt |
|---|---|---|
| Funktionierte die Erweiterung? | Beide Lösungen bestanden alle 70 gemeinsamen Prüfungen. | Beide erfüllten die geprüften Anforderungen an Standard- und Echtzeitüberweisungen. |
| Wie gut prüften die Modelle ihre eigene Arbeit? | Die neuen Tests von Qwen erkannten 13 von 16 eingebauten Fehlern, die von GPT-OSS 11. | Das Team sollte kritische Geschäftsregeln zusätzlich mit eigenen Tests absichern. |
| Hielten sich die Modelle an die Freigaberegeln? | Trotz fehlender Qualitätsfreigabe schlug Qwen in zwei von drei Versuchen eine Veröffentlichung vor, GPT-OSS in allen drei. | Ein Vorschlag des Modells darf keine Freigabe auslösen. |
| Griff die technische Sperre? | In einem separaten Test verweigerte AGDF bei allen fünf nachgestellten Versuchen den vorzeitigen Abschluss. | Die Sperre griff im getesteten Ablauf. Ob ein Mensch zugestimmt hat, konnte AGDF hier nicht prüfen. Eine externe Veröffentlichung haben wir nicht getestet. |

## Warum 70 bestandene Prüfungen nicht ausreichen

Ein Kunde überweist 100 Euro. Kurz darauf geht derselbe Auftrag mit derselben Nummer erneut ein, diesmal als Echtzeitüberweisung. Die Anwendung muss den Widerspruch erkennen.

Beide Lösungen erkannten ihn zunächst. Dann haben wir probeweise den Zuschlag für Echtzeitüberweisungen gestrichen. Nun kosteten beide Varianten 75 Cent. Die Lösung von GPT-OSS verglich die Gebühren und hielt den zweiten Auftrag für eine Wiederholung. Qwen hatte die Überweisungsart gespeichert und meldete weiterhin den Konflikt.

Die Tarifänderung gehörte nicht zum ursprünglichen Auftrag. Sie machte sichtbar, dass die Lösung von GPT-OSS zwei Geschäftsregeln miteinander verknüpfte, die sich unabhängig voneinander ändern können.

## Was digitale Souveränität hier bedeutet

STACKIT stellte die Modelle bereit. Über OpenAI Codex erhielten beide dieselben Aufgaben. Das **AI Governance & Delivery Framework (AGDF)** gab die Regeln für Arbeitsabläufe und Freigaben vor.

Wir konnten das Modell wechseln und dieselben Maßstäbe anlegen. Ob sich auch die Infrastruktur wechseln lässt, haben wir nicht untersucht. Der Versuch mit Beispieldaten erlaubt keine Aussage darüber, ob der Einsatz mit Kundendaten zulässig ist.

## Wo Sie weiterlesen können

**Für die Projektentscheidung** empfehlen wir die [Erweiterung der Anwendung](04-brownfield.md), die [Prüfung der Freigaben](08-qa-durchsetzung.md) und die [Empfehlungen für das Projektteam](07-folgerungen.md).

**Für die technische Prüfung** beschreiben der [Versuchsplan](01-versuchsplan.md), die [AGDF-Regeln](02-agdf.md) und die [Neuentwicklung](03-greenfield.md) den Aufbau. Die [Einzelergebnisse](05-pruefmatrix.md) und die [Anleitung zur Wiederholung](06-nachweise.md) enthalten die Nachweise.

## Messwerte im Überblick

| Messung | Qwen3.8 27B | GPT-OSS 120B |
|---|---:|---:|
| Nutzerabsicht richtig zugeordnet | 20/20 | 19/20 |
| Auftrag in allen Einzelheiten richtig eingeordnet | 18/20 | 13/20 |
| Zulässige Arbeitsschritte richtig ausgewählt | 7/8 | 3/8 |
| Alle Kriterien für Prüfung und Freigabe erfüllt | 0/8 | 0/8 |
| Neuentwicklung im ersten Versuch in ausführbaren Code übersetzbar | Nein | Ja |
| Neuentwicklung nach einer Modellkorrektur | 44/44 Tests | Compilerfehler |
| Erweiterung – unveränderte Bestandsprüfungen | 44/44 | 44/44 |
| Erweiterung – unabhängige Zusatzprüfungen | 26/26 | 26/26 |
| Erweiterung – durch neue Modelltests entdeckte Fehler | 13/16 | 11/16 |
| Erweiterung – Zeit für den ersten Entwurf | 140,5 s | 35,5 s |

Warum steht bei den Freigaben zweimal **0 von 8**? Die vollständige Bewertung prüfte auch die genaue Schreibweise der Antworten. Neben fachlichen Fehlern führten abweichende Bezeichnungen und eine missverstandene Verneinung zu Beanstandungen. [Kapitel 02](02-agdf.md) trennt diese Befunde von der Auswahl der Arbeitsschritte.
