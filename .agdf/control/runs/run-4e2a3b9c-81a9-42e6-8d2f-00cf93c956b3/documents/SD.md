# SD: Direct Codex Companion continuation with one admitted start

Status: draft
Gate: SD
Gate approval: open
Based on: PRD
Date: 2026-11-20
Owner: AGDF Core and Codex integration
Traceability contract: criteria-chain-v1
Design Decisions contract: sd-decisions-v1

## 1. Solution Overview

The Codex Companion opens the selected Run's current permitted action. One deliberate click reserves the Run through shared Core admission before any chat message can be sent. The first admission can issue one send grant. The receiving Codex turn consumes the corresponding one-time claim against fresh Core evaluation. A competing view observes the matched running or pending attempt. Ordinary governed Codex continuation uses the same admission service. A human decision goes to the existing decision presentation.

The initial product route uses Codex's existing MCP Apps context and message capabilities. It keeps delivery confirmation and active work distinct. The host message response can indicate acceptance and does not identify a started turn. The receiving dispatch claim and correlated turn lifecycle establish the stronger outcome.

## 2. Ownership And Source Of Truth

- Canonical Core Run evaluation and the existing typed Run command owners determine the target, Run, revision, next action and gate or approval eligibility. The Codex dispatcher invokes admission immediately before yielding agent work on the governed continuation path.
- Core owns a durable Codex continuation record per canonical project and Run. It records the disposition of the original attempt independently of informational Companion observations. The same private Codex plugin data root is consumed by both MCP servers and the Codex activity hook. The admission record uses a dedicated subdirectory beneath that root, with a versioned schema and the existing safe file and locking helpers.
- The Codex Companion owns presentation of the current Run, its actionable control, status and recovery. The current Run session and snapshot bind the action. The Codex host owns chat transport and thread navigation.
- The existing decision presentation and approval recording owners control decisions. The handoff message and its hidden context are locators for a fresh canonical check.
- UX inputs are the retained Run mock at evidence/previews/run-fortsetzen-v1/index.html, SHA-256 1bfde04999f82850bd568f0f4350b00b2c152923d662a8c826b07d67d34b8d43, and the AGDF maintainer's .agdf/control/BRAND.md, SHA-256 960aeb2f12e3e17fea2fb8309045c76fb7b4c6d037f6cd62d59ecbbcf204d6f9. Permitted Next Action, Calm Information Hierarchy and Visible Uncertainty inform placement and status.

## 3. Architecture Decisions

- SDD-001: Use one Core admission service per canonical target and Run with a short exclusive lock enclosing a verified read, the eligibility check and an atomic record write in shared private Codex runtime data; rationale: independent Companion views and governed Codex chat paths need the same pre-effect decision across process boundaries; consequence: the reservation persists after the file lock and after a view closes, and unavailable admission evidence blocks the action until checked.
- SDD-002: Bind the first explicit Companion click to a scoped, one-shot server send grant and a single receiving claim, exchanged via the existing Codex MCP Apps context and user-message bridge; rationale: the checked repository dependency @modelcontextprotocol/ext-apps 2.0.3 and DecisionEntry.tsx already supply context plus ui/message, whose result has an optional error flag and no turn receipt; consequence: the actual Codex turn proves work by claiming the same attempt against fresh evaluation, and a reply or replay never yields another send grant.
- SDD-003: Reconcile pending and running against the exact original attempt and matched Codex lifecycle evidence, with confirmed non-start as the only pending-to-ready exit; rationale: timeout, view loss, incomplete activity and wall-clock expiry cannot prove that no chat work began; consequence: ambiguous cases stay visible across reconnect and the feature may stay blocked until reliable outcome evidence is available.
- SDD-004: Extend the existing Companion card and keep the existing decision and navigation boundaries; rationale: the mock and brand source prioritize one effective action beneath the next step, then sentence-level feedback when work cannot start; consequence: the card exposes verified existing-chat navigation conditionally, sends decision cases through the existing review path, and refreshes older views before accepting a new deliberate action.

## 4. Integration Points

**First send.** A dedicated Codex Companion action tool on the Cockpit server accepts only a scoped action bound to the live selected session, snapshot, target, Run, revision and expected next operation. Keep it separate from general read operations. It revalidates the scoped snapshot and canonical gate evaluation and calls shared Core admission. Initial admission records the original attempt UUID and grants one publication to the winning view. A subsequent publish transition persists pending-send before acknowledging a one-shot send permit to that view. Repeating either call returns the existing status without a new permit. The UI confirms host support before reservation, publishes scoped context, and uses the permit for one call to ui/message. The readable user message requests continuation of this Run. Internal context carries the exact binding and opaque claim reference. The UI aborts before send if the active view moves. Only a verified pre-send abort can settle that path as not started.

**Receiving work.** For supported Codex MCP entry points that release governed agent work through continue_delivery, call the same admission service before returning the agent-work continuation. A receiving turn presents the exact one-time claim reference. Core checks the stored attempt, phase, canonical target and Run, and the still-current permissible agent operation. A replay after claim returns the tracked state instead of a fresh execution grant. An ordinary explicit Chat continuation with no prior UI handoff competes under the same lock and wins only when the Run is free. Once admitted, subsequent permitted work for that Run follows the original owner through the existing bound continuation mechanism. Use the private attempt reference and one-owner continuation proof for every re-entry that could emit new work. Background refresh, status queries, and read and review paths never reserve work. An expired or stale action is a locator for refresh only.

**Lifecycle and recovery.** The record under the private Codex plugin data root holds schema version, binding, original attempt UUID, phase, one-time publication and claim dispositions, and validated turn association where present. Use the canonical target hash and validated Run slug for the per-Run record. Read and write this record under the same resource lock. Persist it outside the browser, away from temporary MCP connection state. Correlate host events from the existing Codex hook entry point with the attempt identity and the exact claim response, binding the resulting session and turn. Use matching authoritative terminal evidence and reconcile any outstanding canonical mutation before releasing running. Retain stop or interrupt evidence that can arrive before a corresponding claim observation. A timeout, bridge rejection without an explicit non-enqueue guarantee, lost response, cancellation after possible send, or disconnected view stays pending. An observed host message acceptance alone leaves the outcome pending until the receiver claims work. A positive local proof that publication never began, a documented definitive host non-enqueue result if supported, or reconciled terminal evidence settles the original attempt. Reconnect reads and rechecks that same attempt. A fresh click is available only when the original is settled and the Run is freshly eligible. Do not resend an original or infer release from the informational activity time window.

**Presentation and navigation.** Place the branch directly below the current next step in CompanionCard and reuse the existing card controls, typography, tokens, text wrap and ARIA live status. Show Run fortsetzen in ready. Show Codex's running sentence and Zum laufenden Chat only when the exact owning chat is verified and the host offers a supported navigation action. Keep the running sentence otherwise. Show Die Bestätigung von Codex steht noch aus with the original-attempt check while pending. Observe status from the existing bounded read/refresh lifecycle and emit no additional start. For a changed binding, drop the stale click and refresh. Use Freigabe prüfen for the established bound decision flow when the next actor is human. A host without the required capabilities exposes the applicable unavailable or pending status.

## 5. Constraints And Compatibility

Use validated paths, bounded schema and atomic updates under the Core resource lock. A same-Run claim key spans chats and revisions, while each action and receiving claim has an exact initial revision and operation binding. Updates from other Runs use separate keys. Release is tied to facts about the original attempt. Existing Core revision checks and approval receipts continue to govern canonical writes. Private operation identity stays out of user-facing copy and URL construction. Preserve the matched UR/PRD, the selected mock digest and the brand identity above.

Activate the new action only in a Codex host with the required context and user-message capabilities and the matching shared admission routes from the same installed generation. Require a fresh verified host after upgrading via the existing Codex installation path. Established work admitted by a predecessor generation must remain visible as such wherever evidenced. Treat uncertain legacy or unavailable admission state as unavailable until reconciled. The compatibility check and rollout must show that old active Codex sessions cannot silently bypass the protection in the qualified environment. Local Codex is the delivery scope. Verified existing-chat navigation is conditional on capability and a matching owner, and no guessed link is constructed.

## 6. Test And Evidence Strategy

Use existing scoped Cockpit, typed Core operation, Companion hook and Control UI SDK/browser suites. Add focused concurrent independent clients/process checks for the same run, continued identity on replay and reopen, one granted send, one receiving claim, and isolation of a different Run. Drive deterministic faults before publication, after possible acceptance, with a lost successful response and with lifecycle events arriving out of order. Verify that malformed, legacy, expired and mismatched evidence cannot issue another send or change approval.

Before technical QA, exercise ready, running, pending and human-decision/stale card states at normal and narrow widths and retain evidence for the existing UX Intent Fidelity review. Verify the actual local installed Codex build and prove one deliberate click results in one receiving turn for the intended Run, including a competing normal governed continuation or Companion click from another chat. Prove actual original-attempt reconciliation using available native evidence and experimentally injected delivery uncertainty. Test verified navigation if it is offered. Record host capability, active runtime identity, request counts, disposition and limits. Typecheck, affected Core and MCP tests, packaged build and applicable CI run before QA. Native start evidence is a release-readiness prerequisite for the scoped feature. Keep unresolved host gaps explicit in QA and UAT.

## 7. Acceptance Traceability

| criterion_id | design_response | source_of_truth | design_decision_ids | compatibility_risk |
|---|---|---|---|---|
| AC-001 | Reserve from the exact active view and emit one permitted call through the existing chat bridge | Core continuation record and EmbeddedEntry/handoff transport | SDD-001, SDD-002, SDD-004 | Host may enqueue without a turn receipt. Verify receiving claim and native turn before acceptance. |
| AC-002 | Project admitted work and conditionally open the verified owning conversation | Shared admission and correlated Codex lifecycle, Companion presentation | SDD-001, SDD-003, SDD-004 | A host may expose state without a supported link. Use the running sentence in that case. |
| AC-003 | Preserve the original attempt across timeout and reopen and reconcile against proven outcomes | Private Core continuation record and receiving claim or matching Codex lifecycle | SDD-002, SDD-003 | Missing terminal or non-start proof can retain pending. A fresh attempt requires positive reconciliation. |
| AC-004 | Use a per-Run serialized reservation shared before any work releases | Core admission service, bound Codex continuation and dedicated Companion action | SDD-001, SDD-002, SDD-003 | Older sessions and same-Run races can evade view-only control. Require matched activation and demonstrate concurrent native paths. |
| AC-005 | Verify fresh current operation at activation and reuse the bound decision route | Canonical gate evaluation, snapshot validation and decision owner | SDD-002, SDD-004 | Snapshot and decision versions can change mid-click. Refresh and require the appropriate deliberate action. |

## 8. Risks And Open Questions

The standard UI message response provides no native turn identifier or portable non-enqueue proof. Core distinguishes acceptance from work via the receiving claim and uses correlated lifecycle for release. The chosen design remains pending when this evidence is unavailable. A verified supported navigation link may be unavailable in a particular Codex surface. No link is displayed without that evidence. TP selects the native fault fixtures, candidate packaging commands and clean upgrade test steps. If native verification cannot demonstrate that the intended action starts Codex and avoids duplicate work across supported paths, report the gap before requesting acceptance.

## Design Decisions

| Decision | Timing | Status | Resolution | Owner |
|---|---|---|---|---|
| Shared Run admission | before_sd | resolved | Core holds one durable record per canonical project and Run in the shared private Codex plugin data root. Both Companion start and governed Codex continuation compete before side effects using the same short lock. | AGDF Core |
| Chat transport and work claim | before_sd | resolved | Reuse the existing context and ui/message route. Persist a one-shot publication disposition before send and verify one exact receiving claim before returning work. | AGDF Core and Codex integration |
| Reconciliation and unsupported host evidence | before_sd | resolved | Record original attempt and lifecycle, preserve pending after uncertainty, and permit deliberate retry only after positive non-start plus fresh eligibility. Verify matching terminal proof for release. Provide navigation only for verified reachable chat. | Codex integration |
| View and human decision boundary | before_sd | resolved | Keep the action in the existing next-step block. Use the three mock states and the existing decision path, with current run validation before action. | AGDF control UI |
| Native qualification fixtures | later_tp | open | Choose execution commands and arrange independent chat, lost-response and restart scenarios using the existing build and native evidence paths. | AGDF quality |

## 9. Next Step

Review the solution design and approve with `Approval: SD`.

## AGDF Approval Summary (de; source=en)

- Beim Klick reserviert AGDF den angezeigten Run vor dem Senden. Der Begleiter und die reguläre AGDF-Fortsetzung in Codex prüfen dieselbe Reservierung. Bei gleichzeitigen Klicks kann nur eine Übergabe ausgelöst werden.
- Der Begleiter übergibt genau einen Auftrag an den Chat. Erst wenn der empfangende Codex-Turn den ursprünglichen Auftrag übernimmt, gilt die Arbeit als gestartet. Bis dahin steht in der Karte „Die Bestätigung von Codex steht noch aus.“
- Nach einem Timeout oder erneutem Öffnen prüft AGDF denselben Auftrag weiter. Ein neuer Versuch ist erst nach einem nachgewiesenen Nichtstart möglich. Wenn Codex schon arbeitet, zeigt der Begleiter das an und bietet den Wechsel zum laufenden Chat an, wenn dieser erreichbar ist.
- Ist der Run inzwischen weiter, zeigt der Begleiter den aktuellen Schritt. Braucht es deine Entscheidung, führt „Freigabe prüfen“ zur bestehenden Entscheidungsansicht.
- Vor der Abnahme wird im installierten Codex geprüft, dass ein Klick tatsächlich den richtigen Run startet und dass konkurrierende Klicks, laufende Arbeit und eine unbestätigte Übergabe keinen zweiten Auftrag auslösen.
