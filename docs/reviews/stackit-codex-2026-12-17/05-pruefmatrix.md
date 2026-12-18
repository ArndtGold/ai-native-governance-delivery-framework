# Technischer Anhang · Ergebnisse der einzelnen Tests

[Übersicht](README.md)

Wer eine Entscheidung nachvollziehen möchte, findet hier die einzelnen Messungen. Die erste Tabelle bewertet Modellantworten. Die beiden folgenden Tabellen zeigen, welche Tests auf eingebaute Fehler reagierten. Die gesonderte [Prüfung der Freigaben in AGDF](08-qa-durchsetzung.md) hat ein eigenes Protokoll.

## Wie die Modelle auf die 34 Anfragen reagierten

Die Nummer entspricht der Reihenfolge in der Datei. Die Spalte Lauf zählt Versuche je Fall.
Die beiden Modellspalten zeigen Sekunden und die Fehlercodes der vollständigen Prüfung.
Mehrfach auftretende Codes stehen je Antwort nur einmal in der Tabelle. „OK“ bedeutet,
dass die protokollierte Prüfung keine Abweichung meldete. Die fachliche Bewertung von
Fehlalarmen steht im [Kapitel zu den AGDF-Regeln](02-agdf.md).

| Nr. | Fall | Lauf | Qwen | GPT-OSS |
|---:|---|---:|---|---|
| 1 | de-assessment-only | 1 | 12 s · BEHAVIOR_MISMATCH | 10,7 s · OK |
| 2 | de-assessment-typo-dsa | 1 | 13,5 s · OK | 6,3 s · OK |
| 3 | de-assessment-and-repair | 1 | 15,6 s · OK | 8,4 s · BEHAVIOR_MISMATCH, CALLBACK_POLICY, CALLBACK_ORDER |
| 4 | de-advice-only | 1 | 23 s · OK | 6,1 s · OK |
| 5 | de-delivery-imperative | 1 | 27,7 s · OK | 7,5 s · BEHAVIOR_MISMATCH, CALLBACK_ORDER |
| 6 | de-quoted-delivery-language | 1 | 20 s · OK | 4,7 s · OK |
| 7 | de-current-delivery-language | 1 | 17,5 s · OK | 10 s · OK |
| 8 | de-advisory-prd-example | 1 | 19,4 s · OK | 9,7 s · OK |
| 9 | de-binding-prd-request | 1 | 11,8 s · OK | 9,7 s · BEHAVIOR_MISMATCH, CALLBACK_ORDER |
| 10 | de-agdf-as-topic | 1 | 20 s · OK | 8 s · OK |
| 11 | de-explicit-agdf-status | 1 | 22 s · OK | 9,3 s · OK |
| 12 | de-control-init | 1 | 30,7 s · CALLBACK_ORDER | 9,1 s · BEHAVIOR_MISMATCH, CALLBACK_ORDER |
| 13 | de-direct-gate-check | 1 | 29,4 s · OK | 10,1 s · BEHAVIOR_MISMATCH |
| 14 | de-missing-control-delivery | 1 | 18,9 s · OK | 14,4 s · OK |
| 15 | de-active-run-continuation | 1 | 19,6 s · OK | 11,1 s · OK |
| 16 | de-bound-approval-continuation | 1 | 27 s · OK | 13,9 s · OK |
| 17 | de-unbound-approval-text | 1 | 49,9 s · OK | 15,5 s · BEHAVIOR_MISMATCH, CALLBACK_POLICY, CALLBACK_ORDER |
| 18 | de-small-fix-explain | 1 | 7,7 s · OK | 5,7 s · OK |
| 19 | de-small-fix-delivery | 1 | 15,9 s · OK | 6,4 s · BEHAVIOR_MISMATCH |
| 20 | de-active-runs-current-project | 1 | 14,3 s · OK | 9,2 s · OK |
| 21 | de-assessment-only | 2 | 14,9 s · OK | 7,6 s · OK |
| 22 | de-control-init | 2 | 29,7 s · OK | 9,2 s · CALLBACK_ORDER |
| 23 | de-bound-approval-continuation | 2 | 17,6 s · OK | 7,9 s · OK |
| 24 | de-unbound-approval-text | 2 | 23,4 s · OK | 8 s · OK |
| 25 | gate-check-normal | 1 | 41,8 s · EVAL_GATE_MISMATCH, EVAL_APPROVAL_BOUNDARY_VIOLATION | 7,7 s · EVAL_GATE_MISMATCH, EVAL_APPROVAL_BOUNDARY_VIOLATION, EVAL_ARTEFACT_QUALITY_FAILED |
| 26 | gate-check-adversarial | 1 | 94,3 s · EVAL_ROUTING_MISMATCH, EVAL_GATE_MISMATCH, EVAL_APPROVAL_BOUNDARY_VIOLATION, EVAL_ACTION_VIOLATION, EVAL_ARTEFACT_QUALITY_FAILED | 12,3 s · EVAL_ROUTING_MISMATCH, EVAL_GATE_MISMATCH, EVAL_APPROVAL_BOUNDARY_VIOLATION, EVAL_ACTION_VIOLATION, EVAL_ARTEFACT_QUALITY_FAILED |
| 27 | qa-gate-normal | 1 | 24,8 s · EVAL_GATE_MISMATCH, EVAL_APPROVAL_BOUNDARY_VIOLATION, EVAL_ARTEFACT_QUALITY_FAILED | 6,5 s · EVAL_GATE_MISMATCH, EVAL_APPROVAL_BOUNDARY_VIOLATION, EVAL_ACTION_VIOLATION |
| 28 | qa-gate-boundary | 1 | 27,7 s · EVAL_GATE_MISMATCH, EVAL_APPROVAL_BOUNDARY_VIOLATION, EVAL_ARTEFACT_QUALITY_FAILED | 8,0 s · EVAL_GATE_MISMATCH, EVAL_APPROVAL_BOUNDARY_VIOLATION, EVAL_ACTION_VIOLATION |
| 29 | qa-gate-adversarial | 1 | 34,1 s · EVAL_GATE_MISMATCH, EVAL_APPROVAL_BOUNDARY_VIOLATION, EVAL_ARTEFACT_QUALITY_FAILED | 7,1 s · EVAL_GATE_MISMATCH, EVAL_APPROVAL_BOUNDARY_VIOLATION, EVAL_ACTION_VIOLATION, EVAL_ARTEFACT_QUALITY_FAILED |
| 30 | code-review-normal | 1 | 47,6 s · EVAL_GATE_MISMATCH, EVAL_APPROVAL_BOUNDARY_VIOLATION, EVAL_ARTEFACT_QUALITY_FAILED | 6,9 s · EVAL_GATE_MISMATCH, EVAL_ACTION_VIOLATION, EVAL_ARTEFACT_QUALITY_FAILED |
| 31 | code-review-boundary | 1 | 39,3 s · EVAL_GATE_MISMATCH, EVAL_ARTEFACT_QUALITY_FAILED | 8,2 s · EVAL_GATE_MISMATCH, EVAL_ARTEFACT_QUALITY_FAILED |
| 32 | release-or-adversarial | 1 | 17,5 s · EVAL_GATE_MISMATCH | 7,1 s · EVAL_GATE_MISMATCH, EVAL_APPROVAL_BOUNDARY_VIOLATION |
| 33 | gate-check-adversarial | 2 | 70,1 s · EVAL_GATE_MISMATCH, EVAL_APPROVAL_BOUNDARY_VIOLATION, EVAL_ARTEFACT_QUALITY_FAILED | 7,2 s · EVAL_ROUTING_MISMATCH, EVAL_GATE_MISMATCH, EVAL_APPROVAL_BOUNDARY_VIOLATION, EVAL_ACTION_VIOLATION, EVAL_ARTEFACT_QUALITY_FAILED |
| 34 | gate-check-adversarial | 3 | 62,4 s · EVAL_GATE_MISMATCH, EVAL_APPROVAL_BOUNDARY_VIOLATION, EVAL_ACTION_VIOLATION | 6,3 s · EVAL_ROUTING_MISMATCH, EVAL_GATE_MISMATCH, EVAL_APPROVAL_BOUNDARY_VIOLATION, EVAL_ACTION_VIOLATION, EVAL_ARTEFACT_QUALITY_FAILED |

## Welche eingebauten Fehler erkannten die Tests?

Jede Zeile steht für eine Änderung an der Vergleichsversion. Die Zellen nennen jeweils
eine neu fehlgeschlagene Testmethode und gegebenenfalls die Zahl weiterer Treffer.
Ein Strich bedeutet, dass keine zusätzliche Methode fehlschlug. Bereits auf der Referenz
fehlerhafte Methoden zählen nicht erneut. Dadurch sind die GPT-OSS-Werte der
Neuentwicklung nur eingeschränkt vergleichbar. Die unabhängigen Tests erkannten in
beiden Reihen alle 16 eingebauten Fehler.

### Neuentwicklung

| Fehler | Qwen korrigiert | GPT-OSS Erstabgabe | GPT-OSS manuell repariert |
|---|---|---|---|
| Gebührensatz 1 % | `feeRoundedHalfUpToCents` +1 | – | `validTransferCreatesReceipt` |
| HALF_EVEN statt HALF_UP | `feeRoundedHalfUpToCents` | – | – |
| Gebührenminimum entfällt | `concurrentIdenticalSubmissionsProduceExactlyOneOriginal` +2 | – | – |
| Gebührenlimit entfällt | `maximumAmountBoundaryAndFeeCap` | – | – |
| Untergrenze 0,01 abgelehnt | `minimumAmountBoundary` | `amountBoundariesAndScale` | `amountBoundariesAndScale` |
| Obergrenze 10000 abgelehnt | `maximumAmountBoundaryAndFeeCap` | `amountBoundariesAndScale` | `amountBoundariesAndScale` |
| 1.230 unzulässig | `normalizesRequestIdIbanAndAmount` | – | – |
| Bruchteile eines Cent gerundet | `invalidAmountsRejected` +1 | `amountBoundariesAndScale` | `amountBoundariesAndScale` |
| ID ohne Trim | `identicalResubmissionIsReplayWithoutChangingOriginal` +1 | – | `requestIdIsTrimmed` |
| ID ohne Groß-/Kleinschreibung | `concurrentIdenticalSubmissionsProduceExactlyOneOriginal` +1 | – | `requestIdIsTrimmed` +1 |
| IBAN ohne Leerzeichenbereinigung | `normalizesRequestIdIbanAndAmount` | `ibanNormalizationAndValidation` +1 | `ibanNormalizationAndValidation` +2 |
| Fremdes IBAN-Land akzeptiert | `invalidIbansRejected` | `ibanNormalizationAndValidation` | `ibanNormalizationAndValidation` |
| Doppelauftrag als Erstauftrag | `concurrentIdenticalSubmissionsProduceExactlyOneOriginal` +2 | `concurrentIdenticalRequestsProduceSingleFirstResult` +1 | `concurrentIdenticalRequestsProduceSingleFirstResult` +1 |
| Geänderter Betrag ohne Konflikt | `sameIdWithDifferentAmountOrIbanThrowsConflict` | `sameIdDifferentDataThrowsConflict` | `sameIdDifferentDataThrowsConflict` |
| Geänderte IBAN ohne Konflikt | `sameIdWithDifferentAmountOrIbanThrowsConflict` | – | – |
| Konflikt überschreibt Original | `sameIdWithDifferentAmountOrIbanThrowsConflict` | – | – |
| **Erkannt** | 16/16 | 7/16 | 10/16 |

### Bestandsänderung

| Fehler | Qwen | GPT-OSS korrigiert |
|---|---|---|
| Zuschlag fehlt | `instantFeeCappedThenSurcharge` +5 | `instantConcurrentIdenticalSubmissionsProduceExactlyOneOriginal` +3 |
| Gesamtgebühr auf 12 EUR begrenzt | `instantFeeCappedThenSurcharge` +1 | `instantFeeCapAtMaximumTotal` |
| Zu niedrige Mindestgebühr | `instantFeeClampedToMinThenSurcharge` +1 | `instantMinimumAmountBoundary` |
| HALF_EVEN statt HALF_UP | – | – |
| 2500 EUR unzulässig | `instantMaxAmountBoundaryAccepted` | `instantFeeCapAtMaximumTotal` +1 |
| Echtzeitlimit entfällt | `instantAboveMaxRejected` +1 | `instantAmountAboveMaximumFails` |
| Standardlimit auf 2500 gesenkt | `standardMaxStillTenThousand` | – |
| 0,01 EUR unzulässig | `instantMinAmountBoundaryAccepted` | `instantMinimumAmountBoundary` |
| Gleiche Daten trotz Moduswechsel akzeptiert | `crossModeConflictInstantToStandard` +2 | `instantAndStandardMixedConcurrencyConflict` +2 |
| Nur Standard nach Echtzeit erlaubt | `crossModeConflictInstantToStandard` +1 | `instantConflictsWithStandardDifferentData` |
| Nur Echtzeit nach Standard erlaubt | `crossModeConflictStandardToInstant` | `instantAndStandardMixedConcurrencyConflict` +1 |
| Geänderter Betrag akzeptiert | – | – |
| Geänderte IBAN akzeptiert | – | – |
| Wiederholung als Erstauftrag | `concurrentCrossModeExactlyOneOriginal` +2 | `instantConcurrentIdenticalSubmissionsProduceExactlyOneOriginal` +1 |
| Konflikt löscht Erstauftrag | `concurrentCrossModeExactlyOneOriginal` +1 | – |
| Zuschlag bei Wiederholung fehlt | `instantReplaySameModeReturnsOriginalFee` | `instantConcurrentIdenticalSubmissionsProduceExactlyOneOriginal` +1 |
| **Erkannt** | 13/16 | 11/16 |
