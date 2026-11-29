# OR: Replace the Codex continuation boot boundary with a version rule

Gate: OR
Type: Orchestration Report
Report mode: `OR-full`
Status: `done`

## Run

- run_id: run-cce016cb-b5f1-41d5-a13d-2704a8c01bf7
- related_ur: .agdf/control/runs/run-cce016cb-b5f1-41d5-a13d-2704a8c01bf7/documents/UR.md
- related_prd: .agdf/control/runs/run-cce016cb-b5f1-41d5-a13d-2704a8c01bf7/documents/PRD.md
- related_sd: .agdf/control/runs/run-cce016cb-b5f1-41d5-a13d-2704a8c01bf7/documents/SD.md
- related_tp: .agdf/control/runs/run-cce016cb-b5f1-41d5-a13d-2704a8c01bf7/documents/TP.md
- related_qa_report: .agdf/control/runs/run-cce016cb-b5f1-41d5-a13d-2704a8c01bf7/documents/QA_REPORT.md
- mode_slice_decision: structured_slice
- current_gate: OR
- decision: pass

## Gate State

| Gate or step | Status | Evidence |
|---|---|---|
| UR | approved | .agdf/control/runs/run-cce016cb-b5f1-41d5-a13d-2704a8c01bf7/documents/UR.md |
| Brownfield Review | done | .agdf/control/runs/run-cce016cb-b5f1-41d5-a13d-2704a8c01bf7/documents/BROWNFIELD_REVIEW.md |
| Mode/Slice Decision | structured_slice | .agdf/control/runs/run-cce016cb-b5f1-41d5-a13d-2704a8c01bf7/documents/BROWNFIELD_REVIEW.md |
| PRD | approved | .agdf/control/runs/run-cce016cb-b5f1-41d5-a13d-2704a8c01bf7/documents/PRD.md |
| SD | approved | .agdf/control/runs/run-cce016cb-b5f1-41d5-a13d-2704a8c01bf7/documents/SD.md |
| TP | approved | .agdf/control/runs/run-cce016cb-b5f1-41d5-a13d-2704a8c01bf7/documents/TP.md |
| Brownfield Analysis | done | .agdf/control/runs/run-cce016cb-b5f1-41d5-a13d-2704a8c01bf7/documents/BROWNFIELD_ANALYSIS.md |
| CD+Tests | done | .agdf/control/runs/run-cce016cb-b5f1-41d5-a13d-2704a8c01bf7/documents/CD_TESTS.md |
| CR | done | .agdf/control/runs/run-cce016cb-b5f1-41d5-a13d-2704a8c01bf7/documents/CODE_REVIEW.md |
| QA | approved | .agdf/control/runs/run-cce016cb-b5f1-41d5-a13d-2704a8c01bf7/documents/QA_REPORT.md |
| UAT | approved | Approval: UAT · 2026-11-29 · presentation 7f786bea-9823-43e8-bf2f-410e2d3e3040 sha256:cddcb2024c6884f655286055e9aaa0878916519a2ab0b03ef5eea6c48add1c12 |

## Run Status Card

| Run status | Value |
|---|---|
| Status | delivered; code pushed, late run records uncommitted |
| Current gate | OR |
| Allowed now | delivery closeout; commit and push of the run records to PR #84 and merging the base upward into PR #85 and PR #86 as instructed by the owner |
| Blocked by | none |
| Missing approval | none |
| Next step | commit the run records on agdf/pr84-continuation-locks, push to codex/agdf-companion-reader-and-continuation, then merge upward into #85 and #86 |
| Quality outlook | good; remaining gaps are a repeatable browser run (Windows harness path, not in CI), a live Codex host and the native re-qualification |

## Delivered

| Item | Evidence |
|---|---|
| Version rule in the handoff store: every non-schema-2 handoff record, including PR #84 schema-1 records, blocks a Companion start only until it is older than `HANDOFF_BOUNDS.pending` (10 minutes) and is then removed on access; the store is again the only Companion start decision point | packages/core/lib/companion/codex-continuation.js; codex-continuation-admission-test.js 8/8 (SCN-004 loop over young and aged schema-1 and schema-3 records) |
| A retained executable claim of an older AGDF version never blocks a Companion start or an ordinary continuation | admission and mcp-server retained-claim tests |
| Boot boundary removed: `executable-boot-boundary.js`, its test, `system-boot.js`, the dispatcher and cockpit pass-through, `CODEX_SHARED_ADMISSION_PROTOCOL`, the claim fields `boot_id`/`admission_protocol`, the inventory entry and conditional branch, the worker compile block | commit 08970e9b (26 source files, 89 insertions, 691 deletions); repository search on #84, #85 and #86 |
| `package.js` and `install-local-plugin.js` byte-identical to main 6e166cab; Companion continuation UI and action byte-identical to 450221f5 without restart and older-connection states | git diff; Vitest continuation tests and typecheck |
| Data root tolerance kept: a leftover `mcp/executable-boot-boundary.json` is still accepted and retired through a module-local constant | packages/cli/lib/plugin-runtime.js:12; plugin runtime test |
| Native qualification unchanged with nine observations including `predecessor_excluded` (source revision aa3e1318) | plugin-provenance.js; qualification test |
| Probe README without boot paragraphs; probe passes the attempt id to `admission.claim` | scripts/native-probes/README.md; probe diff |
| Merge-up into #85 (8a1ea8c4) and #86 (5a739793) with each branch's own companion file lists kept and compatibility records regenerated | merge commits; compatibility:check 56/0 on each tree |

## Not Delivered / Intentionally Deferred

| Item | Reason | Next owner or gate |
|---|---|---|
| Native re-qualification of the Codex continuation on a real Codex host | outside the TP scope | owner, native qualification recording |
| Windows path fix in the browser fixtures (`new URL(...).pathname` gives `/C:/...` as Vite entry) and the browser cases in CI | found during this run; outside the TP scope | owner, follow-up change |

## Evidence

| Evidence | Source | Covers | Strength |
|---|---|---|---|
| Handoff store 8/8 | node --test packages/core/test/codex-continuation-admission-test.js | version rule, retained claim | direct |
| Continuation, safety, plugin runtime, package contents, run-view suites; runtime integrity | npm scripts listed in CD_TESTS.md | dispatcher, packaging, launcher tolerance | direct |
| Browser cases 25/25 on Windows 11 at 08970e9b with a temporary uncommitted harness path correction | npx playwright test test/browser/sdk-trace.spec.mjs --grep "SCN-0"; TP_REVIEW.md Evidence Route Note | SCN-009 aging in the UI | direct, one-off |
| Vitest continuation tests and control-ui typecheck | packages/control-ui | five Companion states | direct |
| compatibility:record and compatibility:check 56/0 on #84, #85 and #86 | npm run compatibility:check | contract text change chain | direct |
| CI 194/194 on #84 (08970e9b), #85 (8a1ea8c4) and #86 (5a739793), merge state clean | gh pr checks on 2026-11-29 | full CI plan | direct |
| TP Review, Clean Implementation Review and Code Review pass without findings | TP_REVIEW.md, CLEAN_IMPLEMENTATION_REVIEW.md, CODE_REVIEW.md | task fulfilment, structure, defects | direct |

## Missing Evidence

| Missing evidence | Impact | Required next step |
|---|---|---|
| Repeatable browser run on Windows or in CI | warn | fix the fixture entry path and decide on Playwright in CI |
| Live Codex app and native continuation re-qualification | warn | owner records it on a real Codex host |
| CD_TESTS.md states that CI provides SCN-V05; sealed, corrected by TP_REVIEW.md and QA_REPORT.md | warn | none; the correction is recorded |

## Risks And Open Items

| Risk or open item | Impact | Owner or mitigation |
|---|---|---|
| A still running PR #84 development build can block a Companion start for up to 10 minutes | warn | accepted in the Brownfield Review; Run revision check rejects a stale second write |
| Tolerance constant for the old boundary file stays in plugin-runtime.js | warn | exit condition in the Brownfield Review: no development build of #84 with that file remains |
| #85 and #86 must take the run-record commit and any further change of #84 again | warn | merge-up after the push in this session |

## Parent Reconciliation Handoff

- outcome: not_applicable
- target_run_id: none
- disposition: not_applicable
- evidence: no OR reconciles_with relationship declared
- missing_evidence: none
- next_action: none

## Programme Aggregation Readiness

- startable: false
- final_ready: false
- acceptance_ref: none
- evidence: not a programme run
- missing_evidence: none
- next_action: none

## Context Graph Impact

- context_graph_impact: none
- context_graph_refs: none
- context_graph_reconciliation: not_applicable
- context_graph_required_action: none
- context_graph_gate_effect: none
- context_graph_evidence: removes an unreleased mechanism and returns the Companion start decision to its existing Core owner; no new SoT or owner

## Knowledge Persistence Decision

- memory_target: scope_artifact
- memory_reason: run-specific evidence stays in the run documents of this Run
- memory_refs: .agdf/control/runs/run-cce016cb-b5f1-41d5-a13d-2704a8c01bf7/documents/

## Next Permissible Step

- next_allowed_action: delivery closeout; commit and push of the run records and merge-up as instructed by the owner
- required_approval: none
- forbidden_until_then: merge of PR #84, PR #85 or PR #86, release

## Approval

OR does not approve later gates. It records the next permissible step.

## AGDF Approval Summary (de; source=en)

- Ergebnis: Die bootgebundene Startgrenze aus PR #84 ist durch eine Versionsregel im Übergabespeicher ersetzt; ein Übergabedatensatz eines anderen Formats sperrt einen Begleiterstart höchstens 10 Minuten, zurückgebliebene ältere Claims sperren nie. Alle Gates von UR bis UAT sind freigegeben, die Reviews ohne Befund, QA pass, CI auf #84, #85 und #86 grün.
- Grenzen: Die Browserfälle liefen nur einmal lokal mit vorübergehender Pfadkorrektur und sind nicht Teil der CI; echte Codex-App und native Neuqualifizierung stehen aus.
- Risiken: Ein laufender PR-#84-Entwicklungsstand kann einen Start bis zu 10 Minuten sperren (akzeptiert); #85 und #86 müssen den Run-Commit nachziehen.
- Nächster Schritt: Run-Unterlagen auf agdf/pr84-continuation-locks committen, zu PR #84 pushen, danach #85 und #86 abgleichen.
