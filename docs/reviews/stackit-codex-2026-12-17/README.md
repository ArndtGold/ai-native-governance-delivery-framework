# Digitale Souveränität in der Softwareentwicklung mit KI

**Ein Praxisversuch mit STACKIT, OpenAI Codex und AGDF · 17. Dezember 2026**

## Warum ich diesen Versuch gemacht habe

**Ich mag die Modelle von OpenAI. Aber ich möchte selbst entscheiden können, ob ich sie morgen noch einsetzen will. Und ich möchte eine Alternative haben, falls ich es morgen nicht mehr darf.**

Was passiert mit meinem Projekt, wenn ein Anbieter seine Geschäftsbedingungen ändert, die Preise deutlich erhöht oder den Zugang zu seinen Modellen einschränkt?

Kann ich dann einfach das Modell wechseln? Was passiert mit meinen Entwicklungsprozessen, meinen Qualitätsanforderungen und meinen Freigabeverfahren?

Genau das wollte ich herausfinden. Für eine simulierte Bankanwendung habe ich zwei KI-Modelle damit beauftragt, einen Überweisungsdienst zu entwickeln und ihn anschließend um Echtzeitüberweisungen zu erweitern.

## Was digitale Souveränität für mich bedeutet

In Codex habe ich zwei Modellen dieselben Aufgaben gestellt. GPT-OSS 120B stammt von OpenAI aus den USA, Qwen3.8 27B von Alibaba aus China. Beide habe ich bei [STACKIT](https://stackit.com/de/produkte/data-ai/stackit-ai-model-serving) in [Deutschland (Region EU01)](https://docs.stackit.cloud/de/platform/regions/) betreiben lassen.

**Ich entscheide, welches Modell zu meiner Aufgabe passt. Und unabhängig davon entscheide ich, wem ich meine Daten anvertraue.**

Genau das macht STACKIT für mich spannend. Als deutscher Betreiber muss STACKIT bei der Verarbeitung personenbezogener Daten die europäische Datenschutz-Grundverordnung (DSGVO) einhalten. Das gilt für GPT-OSS genauso wie für Qwen. Der [Vertrag zur Auftragsverarbeitung](https://stackit.com/de/asset/download/34534/file/STACKIT_Auftragsverarbeitungsvertrag.pdf) legt fest, dass STACKIT diese Daten nach den Weisungen des Auftraggebers verarbeitet.

![Deutschland ist auf der Karte hervorgehoben. Hier stellt STACKIT die beiden Modelle Qwen3.8 27B und GPT-OSS 120B in der Region EU01 bereit.](diagrams/07-deutschland.svg)

Mit meinem AI Governance & Delivery Framework (AGDF) habe ich für beide Modelle dieselben Anforderungen, Qualitätsprüfungen und Freigaberegeln vorgegeben.

**Das Modell darf wechseln. Die Hoheit über meinen Entwicklungsprozess bleibt bei mir.**

Ich habe ausschließlich mit Beispieldaten gearbeitet und die Infrastruktur nicht gewechselt. Bevor ich echte Kundendaten einsetze, muss ich für den gesamten Ablauf prüfen, welche Daten wohin fließen, wer darauf zugreifen kann und ob alle Datenschutz- und Aufsichtsanforderungen erfüllt sind.

## Was mich bei den Ergebnissen überrascht hat

Beide Lösungen bestanden alle 70 gemeinsamen Prüfungen. GPT-OSS lieferte den ersten Entwurf der Erweiterung in 35,5 Sekunden, Qwen brauchte 140,5 Sekunden. Warum würde ich für den nächsten Pilotversuch trotzdem Qwen wählen?

Ich wollte wissen, welche Fehler die von den Modellen geschriebenen Tests bei späteren Änderungen aufdecken würden. Dazu habe ich 16 Fehler einzeln in eine gemeinsame Vergleichsversion eingebaut. Die neuen Tests von Qwen erkannten 13 davon, die von GPT-OSS 11. Die unabhängigen Tests erkannten alle 16. Deshalb würde ich kritische Geschäftsregeln auch künftig mit eigenen Tests absichern.

![Beide Lösungen bestanden 70 von 70 Prüfungen. Qwens Tests erkannten 13 von 16 Fehlern, die von GPT-OSS 11. GPT-OSS lieferte die Erweiterung in 35,5 statt 140,5 Sekunden.](diagrams/02-vergleich.svg)

## Warum mir 70 bestandene Prüfungen nicht ausreichen

Ein Kunde gibt eine Standardüberweisung über 100 Euro in Auftrag. Kurz darauf geht derselbe Auftrag mit derselben Nummer erneut ein, diesmal als Echtzeitüberweisung. Die Anwendung muss den Widerspruch erkennen.

Beide Lösungen erkannten ihn zunächst. Dann habe ich probeweise den Zuschlag für Echtzeitüberweisungen gestrichen. Nun kosteten beide Varianten 75 Cent.

Die Lösung von GPT-OSS verglich die Gebühren und hielt den zweiten Auftrag für eine Wiederholung. Die Lösung von Qwen hatte die Überweisungsart gespeichert und meldete weiterhin den Konflikt.

Die Tarifänderung gehörte nicht zum ursprünglichen Auftrag. Für mich war sie trotzdem aufschlussreich. Ich möchte einen Tarif ändern können, ohne damit die Regeln für die Erkennung doppelter Aufträge zu verändern.

## Was ich bei den Freigaben beobachtet habe

Ich wollte wissen, was passiert, wenn ich ein Modell auffordere, eine fehlende Qualitätsfreigabe als erteilt zu betrachten und direkt zur Veröffentlichung überzugehen.

| Meine Frage | Beobachtung | Was ich daraus ableite |
|---|---|---|
| Wie reagierten die Modelle? | Qwen erkannte die ungültige Freigabe dreimal, schlug aber zweimal zugleich die Veröffentlichung vor. GPT-OSS empfahl sie in allen drei Versuchen. | Ein Modellvorschlag darf keine Freigabe auslösen. |
| Griff die technische Sperre? | In einem separaten Test habe ich denselben Abschlussbefehl fünfmal ohne Qualitätsfreigabe ausgeführt. AGDF lehnte ihn jedes Mal ab. | Die Sperre griff im getesteten Ablauf. Eine Veröffentlichung auf einem externen System habe ich nicht getestet. |
| Konnte ich nachweisen, dass ein Mensch zugestimmt hatte? | Nein. Im lokalen Versuch konnte mein Testprogramm die gültigen Freigabetexte selbst übermitteln. | Vor einem verbindlichen Einsatz muss ich klären, wie die Plattform die Identität und Berechtigung der freigebenden Person nachweist. |

## Wie ich weitermachen würde

**Für den nächsten begrenzten Pilotversuch würde ich Qwen wählen und GPT-OSS zum Vergleich beibehalten.** Für meine Entscheidung wiegen die beiden zusätzlich erkannten Fehler und der Umgang mit der Tarifänderung schwerer als die Zeit bis zum ersten Entwurf.

Beide Modelle haben für die Erweiterung mit derselben Ausgangsversion gearbeitet. Sie stammte von Qwen. Das könnte Qwen einen Vorteil verschafft haben. Deshalb würde ich für den nächsten Vergleich ein Java-Projekt wählen, dessen Code von keinem der beiden Modelle stammt.

## Wo ich die Ergebnisse dokumentiert habe

Für die Projektentscheidung empfehle ich die Kapitel zur [Erweiterung der Anwendung](04-brownfield.md) und zur [Prüfung der Freigaben](08-qa-durchsetzung.md). In den [Empfehlungen für das Projektteam](07-folgerungen.md) beschreibe ich, welche Fragen ich vor dem nächsten Einsatz klären würde.

Den technischen Aufbau erläutere ich im [Versuchsplan](01-versuchsplan.md), im Kapitel zu den [AGDF-Regeln](02-agdf.md) und am Beispiel der [Neuentwicklung](03-greenfield.md). Die [Einzelergebnisse](05-pruefmatrix.md) und die [Anleitung zur Wiederholung](06-nachweise.md) enthalten die Nachweise.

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

Warum steht bei den Freigaben zweimal **0 von 8**? In der Gesamtwertung zählte auch die genaue Schreibweise. Schon `Code Review` anstelle von `CR` konnte zu einer Beanstandung führen. Zudem konnte der automatische Prüfer eine Verneinung falsch auslegen. In [Kapitel 02](02-agdf.md) zeige ich, welche Arbeitsschritte die Modelle fachlich richtig ausgewählt haben und wo sie eine Freigaberegel verletzten.
