# CD+Tests

## Decision
- decision: block

## Implementation

The Codex Companion renders the selected Run's current phase and next step. In an eligible, qualified view the action reserves the exact project, Run, revision and next operation before sending one bound request. The Companion and the normal governed Codex continuation compete for the same durable Run reservation. A published attempt remains pending across view loss or missing acknowledgement. Receiving work claims the original attempt once. Correlated terminal evidence and the canonical mutation checks govern recovery.

The card reports running or pending work beneath the next step. A pending human decision uses the existing decision preparation path. The action carries no approval. Navigation to another chat requires verified host support.

## Verification

- The focused Node suites passed 34 checks including independent-process races, exact claims, lost responses, stale selectors, malformed durable state, hook correlation and decision-only routing.
- The Control UI suite passed 8 service tests and 404 component tests. The final copy change passed the focused Companion component suite and the type check.
- The built-UI scenario in the synthetic MCP Apps SDK host verified keyboard activation, one outgoing user message, the exact Run and attempt binding, and the pending state after reopening while the original response was withheld.
- The MCP continuation suite and Cockpit capability-gating suite passed. The continuation suite used the Codex package assembly in a disposable runtime fixture.
- The Copilot inventory review verified two additional Core modules and 30,505 additional bytes in the shared runtime closure. The exact budget is 461 files and 4,866,622 bytes, with zero headroom. Package generation, release preparation and the complete repository build passed.
- The regenerated host compatibility evidence passed all 56 deterministic scenarios. The focused Core/MCP run passed 34 checks, the repository skill replay passed 113 cases and the UI verification stage passed 405 component tests and eight HTTP tests.
- Codex reported local version `0.32.0+codex.local-62adf3b88306` active. The installed Companion resource matched its built digest. A fresh ephemeral app-server context connected both `agdf` and `agdf-cockpit` from `agdf@agdf`. Codex reports six enabled, trusted AGDF hooks. These observations cover installed identity, server discovery and hook configuration.

- The sending card now resumes status reads after issuing the one permitted message. Its status comes from the durable claim while the host reply is outstanding. A regression test reproduced the stale pending state before the change and passed after it. All 35 focused UI checks and TypeScript passed. The rebuilt package also passed the two-view browser scenario with three disposable Runs. Both cards showed the claim within one status polling interval from the test checkpoint, and the same Run received one outgoing message.

- All seven SDK-host browser tests and the built-runtime integrity check passed for the completed build.
- The MCP run passed the contract, continuation, command flow, protocol, Cockpit and generation stages. Its static filesystem check identified an undeclared primitive pair for the private Codex continuation store. The check now declares the exact owner and asserts the fixed directory and read-only open flags. The safety suite and remaining provenance, performance, package and SDK digest stages passed in the focused rerun.

## Companion follow-up

- The follow-up keeps the approved Run fortsetzen action associated with the concrete next step. The Companion now distinguishes preparing the handoff from waiting for Codex and explains the automatic check. The manual Übergabe prüfen action reads the existing handoff. A locally failed start only offers a deliberate retry after readback reports the Run ready. A stale action offers to reload the Run instead of re-enabling the old action.

- The final synthetic SDK browser suite passed all seven scenarios. The 360-pixel keyboard scenario verified the accessible next-step description, a single outgoing message, the pending state after reopen and zero additional messages or send permits after the manual check. All 408 Control UI component tests, eight HTTP service tests and 78 Companion and Core tests passed.

- The existing CI inventory now includes the Core admission test in the Companion suite across all supported lanes. The exact package inventory covers the two shared Core continuation modules, and the dispatch contract test verifies that an attempt and an owner are mutually exclusive. The package, Codex plugin and MCP continuation tests passed.

- The 56 deterministic compatibility scenarios passed for source fingerprint `ededce0c81790572c32726534701299664fef189f77b83c7f3ff232387810853`. The built Companion resource digest is `sha256:f9605067ac18d87a960249390363f07602570cd71b742e2a80a06fa8507e5c38`.

- All 28 stages of the local repository CI plan passed across the original and resumed runs. The HTTP stage used authorized loopback access. The final CLI smoke segment used the canonical macOS temporary directory. The CLI and MCP package consumers, both smoke chains, and the public pages checks passed.

- The regular plugin-only installer registered `agdf@agdf` version `0.32.0+codex.local-eed7260019cf`. Codex reports it installed and enabled. Both build and installed Companion manifests match the actual resource SHA-256 listed above. The installer requires a fresh Codex session to load the updated plugin.

## Remaining verification

SCN-002, SCN-009, SCN-011 and SCN-012 require the exact candidate in a fresh controllable Codex Desktop test environment with disposable Runs. Capture a click and its actual receiving turn, pending recovery across reopen, both two-chat race variants, and the upgrade boundary. The available synthetic SDK evidence supports the local implementation checks. Native candidate activation depends on a matched qualification record for the observed package and host. The current Run is at CD+Tests pending native Desktop evidence.

Computer control denied access to Codex Desktop in this environment. The native click, receiving model turn and two-chat conflict and upgrade scenarios remain outstanding. The standalone browser tests use a synthetic SDK host.

## Follow-up: cancellation in progress

The reproduced cancellation issue was corrected on the linked implementation Run. The selected Run keeps the original grant locked on an Interrupt. It displays “Der Abbruch wurde angefordert.” while confirmation is outstanding, including after reload. A foreign Stop leaves it locked. A matching Stop releases the original claim after the existing mutation checks. The action reappears without a second user message or work grant.

SCN-009 now distinguishes the interruption request from the confirmed end of that same attempt, as requested in the follow-up. The earlier assertion expected a fresh start from the Interrupt signal alone. The new case checks that restarting is unavailable in that interval and that it becomes available automatically on confirmation. The ordinary competing route was refused in the interval. Both before and after evidence are retained.

The new shared admission marker is optional for previous record versions. The claim and browser status remain running at the service boundary with an explicit interruption flag. The UI renders that flag and the dispatcher uses it for the losing route. Late matching results, duplicate interrupts, pending mutations and out-of-order terminal signals were checked. All 26 focused Core/MCP tests, 441 UI component tests in the final serial run and the UI build/typecheck passed. An earlier concurrent component run saw one intermittent failure in the Reader session-expiry test, which passed in isolation and in the full serial repeat. All 27 Chromium SDK tests passed on UI digest sha256:d8f2230a7d770600d9ad558e2c32079df8f4b89eb704ceba359b6aceb3857e2b.

[Case records in the browser test Run](../../run-a29d9bc0-5ca3-4fc4-bc13-73ef06f8827d/evidence/browser-continuation-after-interrupt-fix.json). The native evidence boundary above still applies to this Run.

## Installed candidate and pending handoff across upgrade, 22 November 2026

Two fresh read-only chats in the bundled Codex app-server discovered both AGDF servers from a clean isolated profile on candidate `9d967453`. Two independent app-capable clients opened two disposable Runs with an agent-owned next step. Both received only the Companion render and read routes. The installed qualification check returned `qualification_record_missing`. The installed Companion matches the browser-tested UI digest above.

A second isolated profile received the regular plugin installation from `aa73dfba`, followed by the installation from `9d967453` into the same profile. The predecessor's packaged admission service granted one synthetic send permit against an eligible disposable Run. After upgrade, the original attempt was still pending and its durable record was byte-identical. Competing Companion and ordinary chat admissions and a replay of publication all returned pending. There were zero additional send permits and zero additional work grants. All eight focused admission regression tests passed.

CD+Tests remains blocked. The installed-upgrade result covers durable state preservation. SCN-002, SCN-009, SCN-011 and the live predecessor exclusion in SCN-012 still need a native host observation. The Mac was locked. Independently, the regular build withholds the action until native evidence for this candidate exists. First qualification requires an isolated, host-observable test route constrained to disposable Runs, or an already evidenced matching native qualification record.

[Installed candidate and upgrade evidence](../evidence/native-continuation-preflight-20261122.json).

## Isolated receiving-chat transport probe, 22 November 2026

A standalone test profile now exposes the Companion button and its actual message/context code for one fictional Run. The fixture service shares the Core admission store across two chats. Its sole receiving operation confirms a test marker. It cannot run delivery steps, write approvals or qualify a production installation. To prepare a fresh profile, use `node scripts/native-probes/codex-continuation-transport.mjs prepare`.

Two new read-only conversations in the bundled Codex app-server discovered the fixture service. In a separate disposable profile, one real Chromium click in the synthetic SDK host produced one message and one send permit. The competing and reopened views remained pending. The ordinary receiving attempt was refused and only the original bound receiver claimed the marker. Replaying the claim produced zero additional grants. A non-UI client received no reservation. The desktop fixture remains fresh for an actual macOS panel click.

CD+Tests remains blocked. The Mac was locked during the panel check. Discovery does not establish that a gesture in the Codex panel started a model turn. A native observation on the standalone fixture would establish host transport behavior. End-to-end qualification of the installed plugin still requires the native candidate scenarios above.

[Observed counts and runtime identity](../evidence/native-continuation-transport-20261122.json).

## Browser click through a real Codex app-server turn, 22 November 2026

The isolated profile previously disabled all interactive tool approval. In the first receiving turn Codex reported that the fixture MCP call required approval. The receiver obtained zero grants. The test profile now uses the ordinary on-request policy in its read-only sandbox.

On a fresh fixture, a Chromium click emitted one message. The test bridge forwarded its text and original context to one native turn in the originating Codex chat. The bundled app-server ran the MCP tool and completed that turn. The deterministic local model requested only the fixture marker. The test client answered the native permission request once for the matched chat, tool and attempt. The Core send permit and the receiver grant had the same attempt ID. The ordinary route from a second native chat was refused both while pending and while running. Reopening showed the original pending state and replay obtained zero additional grants.

This exercises the native receiver and the two independent app-server chat contexts. The browser used a synthetic host bridge and no native Codex side-panel gesture was observed. CD+Tests remains blocked on the installed Desktop checks.

[Native turn, counters and correlated attempt](../evidence/codex-browser-to-app-server-turn-20261122.json).

## Rückmeldung zum Prüfergebnis

Der Auftraggeber antwortete auf den Bericht zum Browser- und App-Server-Test mit „Akzeptiert“. Der Test ergab eine Annahme im vorgesehenen Chat. Der konkurrierende Chat und das Wiederöffnen lösten keinen zweiten Auftrag aus. Der im Testplan vorgesehene Klick im installierten Codex-Seitenpanel steht weiterhin aus.

## Installed side panel after restart, 23 November 2026

The installed plugin version is `0.32.0+codex.local-bd4400ce12a4`. Its UI SHA-256 matches the tested candidate. The plugin's MCP Apps side panel visibly opened this Run with CD+Tests current and the sentence “Das Vorhaben ist in der Phase „Umsetzung und Tests“.” The display receipt independently confirmed the first visible render.

The rendered panel contains no Run fortsetzen button. The matching installed generation has no native continuation qualification record. Native application control also explicitly denied access to `com.openai.codex`, although the Mac was reachable. No native action click or paired Desktop-chat start was executed. CD+Tests remains blocked.

[Installed panel observation and test limits](../evidence/native-panel-after-restart-20261123.json).

## Continuation activation correction, 23 November 2026

The activation condition made native click evidence a prerequisite for exposing the very action that needed to be tested. The dispatcher and Companion now enable their shared admission service when the installed generation has matched provenance. The UI still requires server tools, message support and model-context support. The app-only action still requires the displayed current Run binding. Qualification metadata remains an account of completed native observations.

Installed candidate `0.32.0+codex.local-bca176643bbb` matches the corrected dispatcher source. Its normal launchers were tested with isolated data and a disposable canonical Run. Two independent UI-capable connections advertised the app-only action without a native qualification record. One view received one send permit. The other view and the ordinary continuation path were refused while pending. The bound receiver obtained the original attempt once, and the ordinary continuation remained refused while running.

All eleven focused Core/MCP tests passed. UI capability gating passed for both protocol eras, and the MCP skill continuation contract test passed. The test driver initially compared the entire response to a bare domain object and rejected the standard next-action metadata. The corrected assertions checked state and absence of additional reservation/send permission. The installed protocol repeat passed.

CD+Tests remains blocked on native Desktop observations. This correction resolves the missing-action prerequisite. The recorded denial of native Codex app control remains a separate environment constraint.

[Installed activation and shared admission regression](../evidence/continuation-activation-fix-20261123.json).

## Current verification, 24 November 2026

This section supersedes the earlier interpretation that a native Interrupt must be followed by Stop. A correlated native interruption is terminal; outstanding canonical mutations still prevent a new admission.

The installed candidate is 0.32.0+codex.local-0707f59fd7b7. Its continuation Core matches the workspace bytes. All six hooks were observed enabled and trusted after the user's renewed trust. Twelve focused Core/MCP admission tests and sixty Companion continuation/Reader component tests passed on 24 November. An initial component invocation used the repository root instead of the UI directory and incorrectly included archived worktrees without the DOM test environment. That invocation failed; the correctly scoped UI invocation passed all sixty tests. No source change was made for that command error.

Two bounded interruption probes used an ephemeral native chat in the bundled Codex app-server and a deterministic local model. Each claimed only the disposable Run run-f3e156c8-8025-4882-831d-e915c706e695. Codex confirmed interrupted; the installed AGDF admission became settled with ended true without a Stop event. The second probe was observed in the real MCP Apps side panel: the work sentence immediately followed Einen Augenblick, and after interruption the same card automatically restored Run fortsetzen. A regular native model completion on the same Run also settled and automatically restored that action. These were native API lifecycle tests, not Desktop Stop-button clicks.

An independent native read-only chat was refused while the fixture was running, with no execution continuation and zero model turns. A subsequent synthetic DOM click on Run fortsetzen in the real Codex MCP Apps side panel published the new original attempt 4640a145-35ec-4f56-910a-01595e45f644. The card showed pending confirmation. The independent native chat was again refused while pending, with no execution continuation and zero model turns. Clicking Übergabe prüfen and switching to another fixture Run and back retained the original pending record and offered no second start. The source panel interface supports synthetic locator clicks, not native pointer input.

Evidence is retained under probe-results/companion-continuation-review-20261123: agdf-native-interrupt-fixed-20261123.result.json, agdf-native-interrupt-panel-20261124.result.json, agdf-native-normal-end-20261124.result.json, agdf-panel-competing-chat-20261124.json, agdf-panel-competing-pending-20261124.json, native-running-20261124.jpg, native-after-interrupt-20261124.jpg, native-after-normal-end-20261124.jpg and native-pending-reopened-20261124.jpg.

Current limits: the latest panel-originated handoff is still awaiting its actual receiving chat turn. The installed native two-Companion-chat race and live predecessor exclusion across upgrade are not established by these API and synthetic-host results. The earlier installed-upgrade persistence evidence remains historical. Accordingly T-004 is incomplete and CD+Tests remains block; no CR completion, QA pass, UAT or release is inferred. After the queued original message is delivered, inspect and claim only that original attempt and observe its matched regular end. Complete or explicitly resolve the remaining native scenario gaps before readiness.

## Latest receiving-turn and upgrade-boundary result, 24 November 2026

The actual panel-originated attempt 4640a145-35ec-4f56-910a-01595e45f644 was subsequently delivered to this Codex chat, claimed exactly once and associated with native turn 01a20d9a-257b-7b10-8893-dc7f7eed78d6. A competing independent native chat received no work continuation. After that receiving answer ended, the original record became settled with ended true, and the actual panel visibly showed Run fortsetzen again. Evidence: probe-results/companion-continuation-review-20261123/panel-receiver-20261124.json, panel-receiver-ended-20261124.json and agdf-panel-competing-receiver-20261124.json. The panel screenshot API returned the ready card once; later capture/DOM requests timed out, so no new screenshot file is claimed for this last read.

A new native generation-transition probe kept a real ephemeral predecessor Codex model turn alive while starting a second native chat with the candidate runtime and the same private continuation data root. The retained predecessor generation 015f5b58 (dispatcher c0173665) already participates in shared admission. The candidate e0796a0f (dispatcher c0324225) refused the competing request and left the original record unchanged. Evidence: native-live-generation-transition-20261124.json in the same probe-results directory. This is a native API transition, not a regular installer or Desktop UI gesture.

The older predecessor generation 11524399 (dispatcher 71df09b4, retained installed plugin 0.32.0+codex.local-bd4400ce12a4) has a different boundary. Without native qualification it returns ordinary work without writing a shared admission record. The current candidate then admits the same Run while that old native turn is still held. The first reproduction used immutable runtime entry points. A separate confirmation used both unchanged actual plugin launchers, a shared isolated data root and native ephemeral chats. Both runtime identities were matched. The candidate returned a new work admission while the old model turn remained live. No production profile was changed; native execution made no source writes or approval decisions. Synthetic prerequisites belonged only to a disposable Quick Task fixture.

This is a blocking compatibility finding for the live predecessor exclusion required by SCN-012 and T-004. The no-duplicate-work guarantee is not established across that older boundary. Merely assuming a restart or reading an absent admission record cannot prove that legacy work ended. The existing executable retention claims are not per-Run work or terminal evidence; this review does not reinterpret them as liveness or erase them. Before readiness, implement or verify a fail-closed supported activation/reconciliation boundary for a predecessor that cannot participate in shared admission. Preserve normal operation once that boundary is positively established.

Primary finding: probe-results/companion-continuation-review-20261123/native-legacy-upgrade-finding-20261124.json. Reproducer: native-legacy-upgrade-probe-20261124.mjs. The initial wrong-phase fixture was rejected for a missing trusted plugin template root; it granted no work and was not counted as a product defect or pass. The successful bounded fixture used the existing synthetic Quick Task setup and deterministic local model only.

CD+Tests remains block. In addition to this compatibility defect, the actual two-Companion Desktop-chat race and regular installer transition remain incomplete. No CR completion, QA pass or later approval is inferred.

## Legacy predecessor exclusion corrected, 24 November 2026

The blocking live-predecessor finding is corrected in the workspace and isolated candidate 0.32.0+codex.local-c6f7b1ef230a (dispatcher 3769e52dbd7eb6b8c42d39a5284635631663449a59f5281a0e7b90e0f836d17e). The normal global installation and its current connections were not changed by this repair.

The existing Core admission owner now checks the launcher's owned generation retention directories before granting a new reservation, publication or receiving claim. Only the adapter's verified current executable root is exempt. A different retained executable or an unreadable boundary is uncertainty and refuses a new start. It is not treated as PID liveness, scoped legacy work evidence or authority to erase a claim. No executable-retention file is modified by this check. Existing pending/running attempts remain observable. A publication refused before the send permit, or an exact receiver positively declined before any work grant, settles only that known non-start; generic observation cannot clear an uncertain handoff. Elapsed time never clears the boundary.

Both ordinary Codex continuation and the Companion use this check. The Companion keeps the phase and next step visible and explains the older connection instead of offering a futile reload. A failed read preserves that explanation. After the executable owner confirms release, polling can restore Run fortsetzen, but does not send automatically. Historical unconfirmed retention can deliberately continue to block readiness even when no old chat is visible. Those records are not silently discarded or declared ended, and this change does not add an adoption or reset command. The supported launcher generation layout and matching producer identity remain required.

The new Core regressions first failed on the preceding source. They cover a retained predecessor, a predecessor arriving between reservation/publication or publication/receipt, the current producer exemption and an unsafe claims path. Core/MCP now passes sixteen tests, including a protocol-level check of both continuation entry points. Sixty-two UI tests pass. TypeScript, MCP static safety, both Cockpit protocol variants, the Codex plugin MCP test and portable plugin validation pass.

Twenty-three existing Chromium SDK scenarios pass without skips or flakes. A new 360-pixel case verifies the actual built warning, zero send/work grants while blocked, automatic action recovery after a fixture-owned release, no automatic message and one deliberate later send. Both snapshots were visually inspected; no horizontal overflow was found. These are synthetic SDK-host browser results, not native Desktop pointer evidence.

The original native failure was repeated with the retained older actual plugin launcher and the corrected actual plugin launcher, a shared isolated data root, two ephemeral bundled Codex app-server chats and a deterministic local model. The old native model turn remained alive. The corrected candidate refused the new request, returned no execution continuation and created no work record. The unmodified older claim was not deleted. After those native executable owners actually terminated, a fresh native candidate chat obtained one work grant. A second candidate chat was refused as already running. No source edit, delivery work or approval was performed by the native receiving probes; synthetic prerequisites were confined to their disposable fixture.

Evidence: probe-results/companion-continuation-review-20261123/native-legacy-fixed-20261124.json, native-after-legacy-release-20261124.json, legacy-fixed-candidate-20261124.json, legacy-fix-source-identity-20261124.json, legacy-fix-checks-20261124.json, browser-legacy-fix-regression-23.json, browser-legacy-boundary-20261124.json, legacy-blocked-360.png and legacy-released-360.png. The earlier failing native finding is retained for before/after comparison.

CD+Tests remains block for the overall Run: the two visible native Companion-chat race and the complete regular installer transition have not been established by this isolated API regression. The current global runtime has not loaded the repair. No full native qualification, CR completion, QA pass, UAT or release is claimed.


## Regular local installation and unresolved predecessor ownership, 26 November 2026

The user's restart loaded the previous regular installation 0.32.0+codex.local-0707f59fd7b7; the tested c6f7b1ef230a candidate had not previously been installed globally. Codex's read-only hooks/list reported all six AGDF hooks enabled and trusted before this installation. The previous installed Core lacked the new predecessor boundary; the isolated candidate and workspace matched SHA-256 ff51f66e917f97028309f550f62dfeb9a95720813c3652253d83629b1efb66e4.

The current sixteen Core/MCP admission tests passed again, including competing processes, lost publication, predecessor arrival at publication and receipt, exact native terminal correlation, and both action and ordinary continuation routes. git diff --check passed. No source-code modification or new native click proof is claimed for this follow-up.

The regular npm run install:codex -- --plugin-only --verbose route completed successfully and installed 0.32.0+codex.local-c6f7b1ef230a. Its installed continuation Core exactly matches the checked workspace digest above and contains the predecessor boundary. The installer reports plugin healthy, MCP included, and a fresh host/session required. Installation is established; activation in the existing Desktop chat is not inferred from it.

The global runtime directory retains 13,695 executable claims across 66 generations. These files do not establish that those connections are active or ended. A read-only native process inspection also found eight detached AGDF owner processes with no living parent launcher, plus two owners attached to current launchers. An orderly SIGTERM shutdown request was sent only to the eight positively selected orphan owners (27369, 44517, 46423, 46542, 47082, 77464, 78073, 87250). None had exited at the bounded follow-up. No current chat was terminated, no process was forcibly killed, and no executable-retention file or unresolved continuation record was deleted or reset. The shutdown request does not establish acknowledgement, original work completion or safe adoption of those retained records.

The installation omission is corrected. Automatic reconciliation of the historical ownership uncertainty is not implemented or established by this installation. The conservative start boundary can therefore still refuse a new start. A further ordinary Desktop restart alone is not evidence that these historical owners or their original work are resolved. Keep the overall CD+Tests decision block; the two-visible-native-Companion race and complete operational upgrade/reconciliation qualification remain outstanding. No CR completion, QA, UAT or release approval is inferred.
