# QA Report: Independent verification of critical changes across a pull request

Status: draft
Gate: QA
Gate approval: open
Based on: TP 1, Brownfield Analysis, CD+Tests, TP Review, Clean Implementation Review and Code Review
Date: 2026-12-26
Owner: AGDF technical QA

## 1. QA Decision

Decision: pass

The local candidate meets the approved scope for technical QA. No applicable finding remains open and no deviation is needed. The draft on GitHub still describes an earlier candidate. This decision grants no merge, publication or user acceptance.

## 2. TP Coverage

- delivered_result: Critical changes receive a separate preventive or corrective check. Both review writers reject conflicting or hidden evidence before saving. In the tested loss sequences the returning proposal received a fresh number that matched the stored approval receipt. Routine edits stop after a sufficient focused check.

[TP Review](TP_REVIEW.md) covers T-001 through T-008, all seven criteria and 23 scenarios. All eight tasks are complete for the scope due at technical QA. None are partial or missing. All seven UX fidelity rows are fulfilled. No task has an unresolved priority or acceptance gap. Final PR comparison remains a handoff obligation.

- AC-001–003. A valid index prefix cannot establish safe cleanup. Paired historical controls A and B demonstrate retry, retained state on contradictory ownership and recovery of a real short write. C checks the displayed number against the saved replacement. D checks both rendered headings outside code across six combinations. A readable closing question alone leaves both headings unverified. The renderer observation supplies that missing evidence.
- AC-004 and AC-007. A preventive success supports only the observed claim. A mismatch keeps the finding open until an eligible replay of the correction succeeds. Author tests alone do not close it. Simulated retry and stop controls distinguish an ended transient failure from an unknown running task. Typo and noncritical link controls required no extra assignment or suite. Removing a decisive assertion changes the claim and requires focused review.
- AC-005 and AC-006. The combined fixture failed when a third reader edit broke two individually passing scopes. The simulated inode-zero path refused writing at acquisition and late write, preserved the destination and left no temporary files. Correcting a contrary description cleared only the wording discrepancy. The joint failure still required correction.

## 3. Evidence

Run run-6bfe6b00-a185-4d8f-9dc7-9da5a2f5dd25, input revision 25, e5a8db9d-aa08-44e9-b243-5edaeedf1f04. Assessed the local candidate over 3d83a285b583250d4bd4b2cb859f63a4145fbc6a. All 35 entries of R5 manifest 66367d6fb7d93121d2e96ae3d3b5d9d2cdb49dd6b2f858b85fe9fd4cec643ee4 matched. The implementation and review records distinguish original inputs from subsequent corrections.

- [Brownfield Analysis](BROWNFIELD_ANALYSIS.md) and [Clean Implementation Review](CLEAN_IMPLEMENTATION_REVIEW.md) confirm the existing contract, review, persistence and allocation owners. Historical references retain their prior scope. No added gate or approval path.
- [CD+Tests](CD_TESTS.md). H-014 is resolved by Q034-CLAUDE-C alone, the native Claude Code 2.1.355 Windows 11 return for the historical case C. It predicted and observed 4 and checked the persisted receipt. C2 was exposed to a prior verdict and is excluded. Q034-H-C separately qualifies Codex. Q034-CTX-01 has a matching corrective return Q034-CTX-02. The study distinguishes observed effects, reported findings and exposure to earlier conclusions.
- [Code Review](CODE_REVIEW.md). Earlier counterexamples remained visible through correction. CR104-01 is supported by FIX104-R5, 9 of 9 replays. In seven mixed-loss variants including a heading cut at EOF, SD advanced 2, 3, 4, 5, 6, repeated 6, then 7. The seven saved receipts matched the repeated presentations and digests, with valid history and seal. TP stayed at 2. The remaining files were untouched.
- CR104-02 through CR104-05 retain FIX104-R2 for the unchanged writers and evaluator. Both routes rejected a coauthor after comparison text or a link, hidden resolutions and adverse list declarations. Prior report, Run, approvals and seal were preserved. The failing interaction required block, partial coverage revise and routine success pass. The later R5 differences were limited to numbering, heading recognition, regression coverage and package size. The separate R5 recheck and build cover those differences.
- macOS, Node 22.22.3, source build 0.33.1. R4 passed 32 revision and 9 surrounding checks. The final heading change passed four focused regression tests in R5. The R5 build, 135 deterministic evaluation cases, 56 compatibility scenarios and exact payload check passed. The generated package matched both host profiles. In an isolated marketplace the omitted instructions failed integrity and exact restoration passed. Unresolved target fixtures for both hosts returned no authority. The installed control adapter remains distinct from the tested source package.
- [MR #104](https://github.com/ArndtGold/ai-native-governance-delivery-framework/pull/104) is still a draft. Main tip and merge base 07a7d636c3a4a157aaf4e98b1c64f151fc04ad5d, 115 paths matched local Git. All 192 selected matrix jobs matched successful [Guardrails results](https://github.com/ArndtGold/ai-native-governance-delivery-framework/actions/runs/51935279856), 194 successful checks overall on the published head. Its description still lists H-014 as open and 131 cases. Reconcile it and reassess the exact published comparison before a merge recommendation.

### Context Graph Impact

- context_graph_impact: update_existing_node
- context_graph_refs: .agdf/control/CONTEXT_GRAPH.md#CG-QUALITY-CONTRACT
- context_graph_reconciliation: resolved
- context_graph_required_action: update
- context_graph_gate_effect: none
- context_graph_evidence: The existing node now connects the critical-only rule, writer checks, scope limits and independent review study. This resolves the follow-up identified in Brownfield Analysis.

## 4. Missing Evidence

- qualification_limits: Historical host observations qualify the assigned fixtures only. The local corrections have no remote CI result or fresh Claude session. Human acceptance and release readiness are outside this technical decision.

No mandatory local QA observation remains missing. Rendered elements were observed in a test fixture. Delivery of chat text does not establish a native UI or a user study. The host checks do not establish an improved detection rate or automatic skill discovery. No nightly result is claimed.

## 5. Risks

- delivery_risks: Fully erased records, misleading remnants or unreliable timestamps can defeat reconstruction. The free-text evaluator has known limits, and the unchanged MCP dependency advisories need separate release triage.

The explicit decision cases do not qualify arbitrary negated or conflicting prose. The existing installation report identified four advisories. Their applicability has not been reassessed here. A valid seal alone cannot establish that numbers were never reused.

## 6. Required Next Step

Request the human QA decision on this exact report and local scope. UAT remains pending.

## 7. Gate Approval

Approve this QA decision only with:

`Approval: QA`

## AGDF Approval Summary (de; source=en)

- Ergebnis: Die technische QA für den lokalen Stand ist bestanden. Alle acht Aufgaben und die fünf Review-Befunde sind geprüft. In sieben Verlustvarianten erhielt die zurückkehrende Fassung die Nummer 6. Wiederholung und gespeicherter Beleg stimmten überein. Beide Schreibwege wiesen unzulässige Nachweise zurück.
- Grenzen: Die 194 erfolgreichen GitHub-Prüfungen gelten für den älteren MR-Stand. Für Claude zählt nur der erste unabhängige Durchlauf am historischen Testfall. Für die lokalen Änderungen gab es keinen neuen Claude-Lauf. UAT und Merge stehen noch aus.
- Risiken: Vollständig gelöschte oder irreführende Daten und unzuverlässige Zeitangaben begrenzen die Rekonstruktion. Die Auswertung freier Texte hat bekannte Grenzen. Vor einem Release sind vier gemeldete Abhängigkeitswarnungen zu bewerten.