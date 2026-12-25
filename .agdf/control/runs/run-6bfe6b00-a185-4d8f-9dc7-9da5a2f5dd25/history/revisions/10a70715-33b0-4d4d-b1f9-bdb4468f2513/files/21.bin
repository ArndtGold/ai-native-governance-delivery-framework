# UR: Verify critical fixes independently across a complete pull request

Planning schema: planned-ur-v1
Planning id: plan-95330758-2393-4e1e-a2f6-145b7525d324
Planning priority: normal

Status: draft
Gate: UR
Gate approval: open
Requirements clarification: complete
Preview requirement: none
Date: 2026-12-24
Owner: AGDF maintainers

## 1. Problem

Two structured AGDF Runs passed QA before four further defects surfaced in [PR #101](https://github.com/ArndtGold/ai-native-governance-delivery-framework/pull/101#pullrequestreview-6479605794). The tests covered individual failures but missed combinations of states. Some checks observed a different result from the one the user relied on. In both Runs the author checked fixes after the independent review. The second reviewer did not examine those fixes again.

The four defects were fixed in `781a87325` and merged into main in `8e1f1f9f`. The remaining need concerns the way AGDF evaluates evidence and closes findings across Runs.

## 2. Goal

Before recommending a merge, show which critical claims have survived attempts to disprove them, which exact changes an independent reviewer rechecked, and which risks remain open. Use the existing gates. Target AGDF 0.34.0 for consideration, subject to a separate delivery decision.

## Affected Users

Maintainers, implementers, reviewers and QA owners who rely on AGDF decisions, as well as users whose data or approvals are affected by a change.

## 3. Scope

| Priority | Existing step | Proposed improvement |
|---|---|---|
| High | Solution design and task plan review | Identify consequential assumptions and construct a counterexample for each. Check the assumption against the original requirement. |
| High | Task plan and implementation tests | Combine relevant failure states. Interrupt recovery itself and check the next retry, including persisted state and unintended changes. |
| High | QA | Compare each critical test assertion with the user-visible or persisted outcome promised by the requirement. Describe any part that remains unverified. |
| High | Code review | Require an independent re-review of material fixes before marking the finding resolved. Link the reviewed revision, the original reproduction and evidence about affected neighboring behavior. |
| High | Delivery closeout | Review the combined diff of all contributing Runs against the actual target branch. Tie the conclusion to a specific PR head and revisit affected claims if it changes. |
| Medium | Delivery closeout | Check statements in the PR description against shipped behavior, tests and known limitations. Correct contradictions before recommending a merge. |

## 4. Non-Goals

No additional general gate, mandatory full-suite rerun for every edit, change to the four product fixes, or expansion of the 0.33.1 patch. This proposal starts no implementation, approval or release.

## 5. Acceptance Signals

Use the pre-fix state `f04be157` and the corrected state `781a87325` as reference cases. A review of the earlier evidence must identify the specific gap even when its existing tests pass. The corrected evidence must demonstrate the corresponding outcome.

| Reference | What the check must establish |
|---|---|
| [Interrupted rollback](https://github.com/ArndtGold/ai-native-governance-delivery-framework/pull/101#discussion_r5032763153) | After a process interruption and a one-time `EBUSY` during cleanup, the next recovery succeeds. The Run is unchanged and the original operation can be applied again. |
| [Archive ownership](https://github.com/ArndtGold/ai-native-governance-delivery-framework/pull/101#discussion_r5032763159) | Contradictory identities after a valid index prefix or a lone unrecorded witness stop cleanup without deleting anything. A genuine partial write remains recoverable. |
| [Version reservation](https://github.com/ArndtGold/ai-native-governance-delivery-framework/pull/101#discussion_r5032763169) | Show 2 and 3, damage record 3 and return to the content of 2. The display and approval receipt must both say 4. Repeating that version must keep 4. |
| [Approval summary](https://github.com/ArndtGold/ai-native-governance-delivery-framework/pull/101#discussion_r5032763186) | Across a numbered-list page break, the renderer must show both follow-up and approval headings outside code. A readable closing question alone is insufficient. |

A material correction checked only by its author must remain visibly pending independent review. A combined review must catch a PR description that promises writes on `ino = 0` when the implementation explicitly refuses them and leaves no temporary files. An unrelated low-risk edit should retain proportionate verification.

## 6. Existing Source Of Truth

- [Quality contract](https://github.com/ArndtGold/ai-native-governance-delivery-framework/blob/8e1f1f9fb18215b0fd3ab11eabb3546ed88ee2ac/plugins/agdf/meta/contracts/quality.md#L47-L68) and the existing task plan review, code review, QA and delivery closeout owners.
- [Archive QA report](https://github.com/ArndtGold/ai-native-governance-delivery-framework/blob/8e1f1f9fb18215b0fd3ab11eabb3546ed88ee2ac/.agdf/control/runs/run-50ea0f4f-4d5e-42e6-b99d-c1de367db8ac/documents/QA_REPORT.md#L40) and [presentation QA report](https://github.com/ArndtGold/ai-native-governance-delivery-framework/blob/8e1f1f9fb18215b0fd3ab11eabb3546ed88ee2ac/.agdf/control/runs/run-ba8f2abe-3824-4feb-8c9d-7b03d8dadd18/documents/QA_REPORT.md#L44) document the review limits.
- [Correction review and tests](https://github.com/ArndtGold/ai-native-governance-delivery-framework/blob/8e1f1f9fb18215b0fd3ab11eabb3546ed88ee2ac/.agdf/control/runs/run-7e61e932-2149-45a7-af71-bb392d66472e/documents/CODE_REVIEW.md) identify the reference fixtures and verification boundaries.

## 7. Risks And Unknowns

Define the threshold for a material correction, what counts as an independent reviewer, and how to report unavailable review capacity. Determine how a combined review can reuse evidence without relying on stale revisions. Avoid introducing extra work for unrelated low-risk changes.

## 8. Next Step

Consider this proposal separately when planning 0.34.0. If selected, start a dedicated Run and settle the review criteria against the four reference cases.

## AGDF Approval Summary (de; source=en)

- Ziel: Nach zwei positiven QA-Entscheidungen traten in MR #101 vier weitere Fehler auf. Kritische Aussagen sollen vor dem Merge anhand konkreter Gegenbeispiele und am tatsächlichen Ergebnis geprüft werden.
- Betroffene: Maintainer, Entwicklung, Review, QA und Nutzer, deren Daten oder Freigaben betroffen sind.
- Umfang: Designannahmen hinterfragen, Fehlerzustände kombinieren, Testaussagen mit Anforderungen abgleichen, wesentliche Korrekturen unabhängig nachprüfen, den gesamten MR über alle Runs prüfen und die Beschreibung mit dem tatsächlichen Verhalten abgleichen.
- Abgrenzung: Die bestehenden Gates nutzen. Keine pauschale zusätzliche Prüfstufe und keine Änderung am Patch 0.33.1.
- Erfolg: Die vier Fälle aus MR #101 decken die damaligen Lücken auf. Eine reine Selbstprüfung wesentlicher Korrekturen bleibt als offen erkennbar. Der falsche Hinweis zu `ino = 0` fällt vor dem Merge auf.
- Grundlage und Grenzen: Quality Contract, beide QA-Berichte und die Regressionstests aus MR #101. Die Kriterien für wesentliche Änderungen und unabhängige Prüfung sind noch festzulegen.
- Nächster Schritt: Für 0.34.0 gesondert einplanen. Der Eintrag ist ein Vorschlag ohne Umsetzungsfreigabe.
