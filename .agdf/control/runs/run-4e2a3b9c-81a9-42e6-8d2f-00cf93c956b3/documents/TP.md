# TP: Direct Codex Companion continuation with one admitted start

Status: draft
Gate: TP
Gate approval: open
Based on: SD
Date: 2026-11-20
Owner: AGDF Core and Codex integration
Traceability contract: criteria-chain-v1
Planning Decisions contract: tp-decisions-v1

## 1. Task List

| task_id | Task | Owner | Dependencies |
|---|---|---|---|
| T-001 | Implement the shared Core admission state and persistence under the Codex data root. Reuse contained file and short lock owners. Integrate exact claim/lifecycle reconciliation and add scoped Core concurrency and recovery fixtures. | AGDF Core | Approved SD and pre-implementation analysis |
| T-002 | Wire the dedicated scoped Companion action and receiving claim into the existing Codex MCP, message and governed continuation paths. Verify exact snapshot, operation, original UUID, one-time send and receiving binding. Exercise independent MCP clients and bridge faults. | AGDF Core and Codex integration | T-001 |
| T-003 | Implement the action and status branches from the retained mock in the existing Companion next-step area. Reuse the card, refresh, existing decision and confirmed navigation capabilities. Extend existing UI and browser evidence for scope, layout, status and recovery. | AGDF control UI | T-001 and T-002 |
| T-004 | Build the exact local Codex candidate and qualify the real click-to-turn start, two-chat conflicts, pending after reopening, and clean-generation compatibility. Retain sanitized evidence and report native blockers. | AGDF Codex integration and QA | T-001, T-002 and T-003 |

## 2. Verification Traceability

| criterion_id | design_decision_id | task_id | scenario_id | expected_result | evidence |
|---|---|---|---|---|---|
| AC-001 | SDD-001 | T-001 | SCN-001 | A valid ready binding writes one scoped reservation before any send permit exists. | Core admission tests for persisted original binding and locked transition. |
| AC-001 | SDD-002 | T-004 | SCN-002 | One native Companion click starts one Codex turn for the fixture Run, whose first governed continuation claims the original attempt. | Native click, privacy-filtered chat/turn trace and matched claim receipt. |
| AC-001 | SDD-004 | T-003 | SCN-003 | The ready card puts Run fortsetzen beneath the selected next step and reports the handoff visibly at narrow width. | Companion render assertions and built SDK-host visual check. |
| AC-002 | SDD-001 | T-002 | SCN-004 | An already admitted ordinary governed Codex continuation blocks a later Companion start for the same Run. | MCP test of ordinary continuation against independently connected action client. |
| AC-002 | SDD-003 | T-001 | SCN-005 | Lifecycle evidence matches only its owning attempt. Delayed start or terminal evidence cannot release or revive an unrelated attempt. | Core and hook fixtures with matched, foreign and out-of-order events. |
| AC-002 | SDD-004 | T-003 | SCN-006 | The running sentence remains visible, and a verified available link opens only the owning chat. Unavailable navigation exposes the sentence alone. | Companion UI and SDK-host scenarios plus a native navigation check if the candidate offers the link. |
| AC-003 | SDD-002 | T-002 | SCN-007 | After host acceptance with the response withheld, the original send path remains singular and replay emits no second message. | SDK bridge fault test paired with persisted Core send-grant evidence. |
| AC-003 | SDD-003 | T-001 | SCN-008 | Reopen or restart observes the original pending record. Proven non-start allows a deliberate fresh request. Elapsed time and generic negatives keep the original pending. | Persistence and recovery scenarios covering process exit, uncertain send, cancelled-before-send and proven settlements. |
| AC-003 | SDD-003 | T-004 | SCN-009 | After an actual Codex send, closing and reopening before the receiving claim preserves the original attempt. A second view issues no new request and the later claim resolves the same attempt. | Installed-host reopen/wait observation with original attempt, host turn and send counts. |
| AC-004 | SDD-001 | T-001 | SCN-010 | Simultaneous actions from independent clients and processes for one Run produce at most one reservation and one permit, while a separate Run can be evaluated independently. | Barrier-synchronized process test with exact permit and outcome count. |
| AC-004 | SDD-002 | T-004 | SCN-011 | Two fresh native chats competing on one Run yield one accepted start. Exercise both Companion against Companion and Companion against the supported ordinary continuation route. | Installed Codex two-chat native trace and request counts, with first-outcome observation on both sides. |
| AC-004 | SDD-003 | T-004 | SCN-012 | A clean upgrade connects both matched admission routes. Old or unresolved continuation evidence prevents silent parallel activation. | Installed identity and guarded predecessor fixtures with package and activation observations. |
| AC-005 | SDD-002 | T-002 | SCN-013 | A Run revision or next operation changes between snapshot, publication and receiving claim. The older action cannot enqueue or claim different work. | Scoped MCP action tests for stale selectors and race at both validation points. |
| AC-005 | SDD-004 | T-003 | SCN-014 | Freigabe prüfen opens the current existing decision. No approval is recorded by the Companion action or a stale click. | UI decision route and Core receipt assertions before and after the action. |

## 3. Test Plan

| criterion_id | scenario_id | test_route | environment | prerequisites_permissions | owner | expected_evidence | unavailable_action |
|---|---|---|---|---|---|---|---|
| AC-001 | SCN-001 | node --test packages/core/test/codex-continuation-admission-test.js | Node in disposable Core fixture | Temporary project and private runtime directory | AGDF Core | Exact record, identity and before-send assertion | Fix the fixture or admission defect before QA. |
| AC-001 | SCN-002 | Installed Codex Desktop with two fixture Runs, one action click and recipient trace | Fresh local Codex session with the exact packaged candidate | Authorized local candidate test install and native Companion access | AGDF Codex integration | Matching Run, click count, turn count, original attempt and installed identity | Record a native qualification gap and stop readiness if the click or receiving turn cannot be observed. |
| AC-001 | SCN-003 | npm --prefix packages/control-ui test and affected Playwright SDK-host scenarios | Node and Chromium loopback test host | Workspace dependencies, Chromium and local test port | AGDF control UI | Visible labeled control, keyboard interaction and resulting pending status | Fix lost placement, keyboard access or status before QA. |
| AC-002 | SCN-004 | npm --prefix packages/mcp-server run test:continuation plus focused Companion action protocol scenarios | Node with separate MCP connections and one shared private runtime root | Disposable Run and exact runtime profile fixture | AGDF Core and Codex integration | Running or pending observation and zero additional send permits | Repair shared admission or report a blocking gap. |
| AC-002 | SCN-005 | node --test packages/core/test/codex-continuation-admission-test.js packages/core/test/codex-companion-activity-test.js | Node with disposable Core and hook data roots | Deterministic clock and terminal/claim event fixtures | AGDF Core | Retained ownership and exact terminal reconciliation evidence | Fix correlation or prevent release and report unresolved evidence. |
| AC-002 | SCN-006 | Control UI tests and native running-chat navigation where exposed | Chromium mock host and qualified installed Codex for an offered link | Two fixture chats, authorized local native read and a verified supported navigation capability for the native branch | AGDF control UI | No second start request, conditionally rendered button and destination evidence when offered | Keep the link unavailable when unsupported. If offered, block readiness without destination proof. |
| AC-003 | SCN-007 | Focused Companion SDK-host scenario with a delayed or withheld ui/message response | Local Chromium and SDK bridge fault fixture | Local loopback access, handoff receipt sink and transport control in the fixture | AGDF Codex integration | One accepted send, pending state and denied repeat across views | Fix ambiguous response handling before native tests. Preserve pending when outcome stays unknown. |
| AC-003 | SCN-008 | node --test packages/core/test/codex-continuation-admission-test.js with separate processes and controlled failure points | Node disposable shared runtime data root | Persisted original attempt, positive non-start fixture and bounded timestamps | AGDF Core | Same attempt after reopen, zero extra requests while unknown and exactly one admissible retry after proof | Repair recovery transitions and document any remaining failure evidence. |
| AC-003 | SCN-009 | Installed Codex with a deliberately delayed receiving claim on a synthetic Run, induce view detach while confirmation remains open | Fresh installed native Codex candidate | Authorized test sessions, supported native observation and bounded control of receiving fixture | AGDF Codex integration | Pending shown on reopen, no extra message, original claim and resulting status | If ambiguity or outcome cannot be observed, retain the gap and withhold native readiness. |
| AC-004 | SCN-010 | node --test packages/core/test/codex-continuation-admission-test.js | Two independent Node processes sharing disposable runtime data | Two unique Run fixtures, concurrent start barrier and preserved evidence ledger | AGDF Core | One winner and conflict result for the same Run, no unrelated Run conflict | Repair lock and binding behavior before integration. |
| AC-004 | SCN-011 | Installed Codex native qualification on separate fixture Runs for both race variants | Fresh native Codex candidate with both bound MCP routes connected | Two authorized native chats, same canonical Run per variant and deterministic coordination evidence | AGDF Codex integration | Exactly one admitted work turn or continuation per variant, and zero competing sends or work grants | Record the missing variant and stop readiness if it cannot be verified. |
| AC-004 | SCN-012 | Build and verify the local Codex candidate with npm run build and the existing npm run install:codex -- --plugin-only --verbose route in supported isolated setup, then run the upgrade scenario | Isolated qualification profile or the explicitly authorized local Codex installation | Readable candidate manifests, fresh session and a controlled predecessor generation or its preserved pending evidence | AGDF Codex integration | Matched generation for both routes, preserved or unavailable state when predecessor work is uncertain | Keep action unavailable on unverified or mixed generation. Report any gap in the proposed rollout. |
| AC-005 | SCN-013 | npm --prefix packages/mcp-server run test:cockpit-gating and focused Companion action protocol scenarios | Node with disposable bound sessions and canonical Run revisions | Synchronized snapshot and revision fixtures, protected Run readback | AGDF Core and Codex integration | No stale send or work grant, refreshed operation, exact rejected binding | Fix current-state checks before native qualification. |
| AC-005 | SCN-014 | npm --prefix packages/control-ui test and npm --prefix packages/mcp-server run test:run-command-flow | Chromium and Node with versioned synthetic decision source | Current and stale decision fixtures, read-only access to approval receipts | AGDF control UI and Core | Current decision opens, approval receipts remain identical until deliberate approval | Resolve any decision or scope discrepancy before QA. |

Reuse current Run and decision fixture builders, Companion hook tests, Cockpit scoped-reader coverage, typed command flow and the SDK trace host. Put the new focused Core scenarios in packages/core/test/codex-continuation-admission-test.js. Add MCP action coverage alongside the existing continuation and cockpit-gating suites. Use packages/control-ui/test/companion-reading.test.tsx and test/browser/sdk-trace.spec.mjs for existing layout, handoff and expiry fixture patterns. Use npm --prefix packages/control-ui run typecheck and npm --prefix packages/control-ui run test:browser -- sdk-trace.spec.mjs, npm --prefix packages/mcp-server test, the affected Core suites, the package build and npm run verify:ci before QA. Retain applicability and any unavailable external CI or host checks. Native command and hook probes can establish installed identity and event fields. The click, handoff and paired-chat result require native Desktop evidence. Use disposable Runs with a bounded no-effect work fixture, never active delivery work as a test target. Record the exact candidate and visible/source evidence for the existing UX Intent Fidelity review. Test logs omit unrelated conversation contents and secrets.

## Planning Decisions

| Decision | Source | Status | Resolution | Owner |
|---|---|---|---|---|
| Native qualification fixtures | SD: Native qualification fixtures | resolved | Use distinct disposable Runs in two fresh native Codex chats to prove same-Run races. Delay the receiving fixture until a second view inspects the original pending attempt, then allow the claim to settle. Reproduce a withheld bridge response deterministically in the SDK host. Build using npm run build and install with the existing plugin-only wrapper in a supported qualification profile or authorized local test context, with a fresh host and proven matched generation before the native checks. Store candidate identity, event correlation and request counts in this Run's evidence. | AGDF Codex integration and QA |

## 4. Brownfield Scope

Inspect approved UR, PRD and SD, Brownfield Review, UX Intent Definition and the retained mock. Confirm the real Codex message capability, both plugin MCP launch paths and the shared private data root. Inspect Cockpit session guards, the existing Continuation and DecisionEntry paths, the Codex lifecycle observer, the canonical Run evaluator, local file locking, package integrity and feature activation. Confirm equivalence and key ownership before adding effects. Preserve unrelated working-tree changes.

## 5. Out Of Scope

The approved slice covers Codex. It does not add other host projections, a background job scheduler, automatic gate approval, or a public release.

## 6. Risks And Blockers

A second permitted start, ambiguous evidence displayed as confirmation, stale/foreign selection acting, unsafe release of unresolved handoff, or bypass of a human approval are blocking defects. Missing native click-to-turn or competing start proof remains a readiness gap. Chat navigation may be absent on a host without verified reachability. Report the observed capability and verify the fallback. Use no speculative retries against the original ambiguous handoff. Resolve any material departure from the approved design before implementing the affected path.

## 7. Next Step

Review the task and test plan and approve with `Approval: TP`.

## AGDF Approval Summary (de; source=en)

- Zuerst entsteht die gemeinsame Reservierung pro Run. Begleiter und reguläre AGDF-Fortsetzung in Codex nutzen sie, bevor sie Arbeit starten.
- Danach wird „Run fortsetzen“ mit der Chat-Übergabe verbunden. Die Karte zeigt laufende Arbeit, eine offene Bestätigung oder die fällige Entscheidung entsprechend dem bestätigten Mock.
- Die Tests zählen Aufträge und Starts bei gleichzeitigen Klicks aus zwei Chats. Sie prüfen auch, dass ein Timeout oder erneutes Öffnen beim ursprünglichen Auftrag bleibt.
- Im installierten Codex wird geprüft, dass der Klick den richtigen Test-Run startet und ein zweiter Chat keinen weiteren Auftrag auslöst. Fehlende native Nachweise werden vor der Abnahme ausgewiesen.
