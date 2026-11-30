# PRD: Replace the Codex continuation boot boundary with a version rule

Status: draft
Gate: PRD
Gate approval: open
Based on: UR
Date: 2026-11-28
Owner: Arndt Gold
Traceability contract: criteria-chain-v1

## 1. Product Scope

The Codex Companion action "Fortsetzen" no longer depends on an operating-system boot check. A Companion start (status, reservation, publication) is decided by the handoff store alone. The store recognizes only its own record format (`schema_version: 2`); any other record for the same Run, including schema 1 of earlier development states, blocks Companion starts for that Run until the record file is older than the longest handoff bound (10 minutes) and is then removed on access.

Everything that only served the boot boundary is removed: the boundary module and its checkpoint writes, the boot id reader and its runtime inventory entries, the boot id and protocol fields in executable claims, the two Companion states that told the user to wait for an older connection or to restart the computer, and the matching README section. The native qualification observation `predecessor_excluded` stays: it predates the boundary and proves that a new plugin generation respects a predecessor's live handoff record. Plugin data roots that already contain the boundary checkpoint file still inspect as owned and uninstall cleanly. The native continuation probe passes the attempt id in the form the store expects.

Delivered on PR #84 and merged up into #85 and #86.

## 2. UX Intent And Success

- ui_ux_impact: low
- ux_intent_definition: directly defined low-impact semantics. Two Companion states disappear because they can no longer occur; no new screen, control or wording is added (Brownfield Review, UI / UX Impact Routing).
- primary_user_intent: Continue a Run from the Codex Companion card with "Fortsetzen" on the machine the developer is working on, without a restart.
- success_signal: On Windows, Linux and macOS, with executable claims of older AGDF versions present, the Companion offers "Fortsetzen" whenever no live handoff exists for the Run.
- primary_decision_or_action: Press "Fortsetzen" on the Companion card.

No preview is required (`Preview requirement: none` in the approved UR).

## 3. Working Modes And Effective State

| working_mode | effective_state | visible_state_types | effective_state_authority | primary_state_presentation_owner |
|---|---|---|---|---|
| Codex Companion continuation | `ready`, `pending`, `running`, `stale` or `unavailable` for the selected Run | continuation action and status line on the Companion card | handoff store (one record per target and Run) | Companion card (`CompanionContinuationAction`) |
| Ordinary chat continuation (`continue_delivery`) | always admitted by the store; Run state decided by gate evaluation and revision checks | chat response | Core gate evaluation | chat |
| Plugin data root inspection and uninstall | `owned` or `foreign` | installer and uninstall output | launcher data root inspection | installer |

## 4. Activation, Blockers, Recovery And Transitions

- activation_and_deactivation: Companion continuation stays available only where it is today (Codex surface, qualified continuation, Companion data root). This slice removes a precondition; it adds no switch.
- blockers_and_visible_next_actions: A live own handoff shows `pending` or `running`. A record of another format or unreadable content shows the existing `unavailable` state until it is 10 minutes old. Executable claims and boot ids never block.
- recovery_paths: An unknown record ages out after 10 minutes and is removed on the next Companion access; the existing visible retry ("Fortsetzen" again) then succeeds. Transient store errors keep the existing `unavailable` projection and retry behavior.
- relevant_state_transitions: Companion start with no record goes from `ready` to `pending` (reserved, then published) and on Codex pickup to `running`; a schema-1 or unknown record moves the Run from `ready` to `unavailable` until it ages out, then back to `ready`; no transition leads to a restart or older-connection message.

## 5. Acceptance Criteria

- criterion_id: AC-001
  - working_mode: Codex Companion continuation
  - source_state: Data root contains a schema-1 executable claim of 0.32.0 in a retained generation; no handoff record for the Run; no boot id available (Windows behavior)
  - trigger: Companion status, reservation and publication for the Run
  - expected_effective_state: Status `ready`; reservation and publication return `pending` and grant the single send
  - visible_feedback: The card offers "Fortsetzen" and then shows the pending handoff
  - blocker_failure_behavior: No `legacy_runtime`, no `unavailable` caused by claims
  - recovery_next_action: none needed
  - observable_success: Continuation starts despite the leftover claim
  - required_evidence: Core test with a real schema-1 claim fixture in `mcp/generations`
- criterion_id: AC-002
  - working_mode: Codex Companion continuation
  - source_state: Same as AC-001 on a host that has a boot id (Linux, macOS), including a claim from the current boot
  - trigger: Companion status, reservation and publication
  - expected_effective_state: Same results as AC-001; the boot id is not read at all
  - visible_feedback: No restart request appears
  - observable_success: No code path reads `/proc/sys/kernel/random/boot_id` or the macOS boot session id
  - required_evidence: Same test as AC-001 plus a repository search showing no boot id reader
- criterion_id: AC-003
  - working_mode: Codex Companion continuation
  - source_state: Handoff record with `schema_version: 1` for the Run, file younger than 10 minutes
  - trigger: Companion status, reservation, publication
  - expected_effective_state: `unavailable` for that Run; the record stays in place
  - visible_feedback: Existing unavailable status on the card
  - recovery_next_action: After the file is 10 minutes old, the next access removes it and returns `ready`
  - observable_success: A schema-1 record blocks for up to 10 minutes instead of being removed at once
  - required_evidence: Core test with controlled clock and file time, before and after the bound
- criterion_id: AC-004
  - working_mode: Codex Companion continuation
  - source_state: Handoff record with `schema_version: 3` (or other unknown content) for the Run
  - trigger: Companion status, reservation, publication
  - expected_effective_state: Same as AC-003
  - observable_success: A newer format is never overwritten or removed while it can still be live
  - required_evidence: Core test as for AC-003
- criterion_id: AC-005
  - working_mode: Ordinary chat continuation
  - source_state: Any handoff record state, including schema-1 and unknown records
  - trigger: `continue_delivery` for the Run
  - expected_effective_state: Not gated by the store; unchanged behavior
  - observable_success: Ordinary continuation proceeds as before
  - required_evidence: Existing dispatcher and MCP continuation tests stay green
- criterion_id: AC-006
  - working_mode: Plugin data root inspection and uninstall
  - source_state: Data root contains `mcp/executable-boot-boundary.json` written by a development state
  - trigger: Data root inspection and retirement
  - expected_effective_state: Inspection returns `owned`; retirement removes the file with the generations
  - observable_success: Uninstall completes on machines that ran a development state
  - required_evidence: Launcher runtime test with the file present
- criterion_id: AC-007
  - working_mode: Codex Companion continuation
  - source_state: Built plugin runtime and Companion UI after the change
  - trigger: Repository and build output search; Companion UI test
  - expected_effective_state: No `legacy` or `legacy_restart` Companion state; no `legacy_runtime` or `boot_restart_required` projection; no `executable-boot-boundary` module, `system-boot` reader, `codex-shared-v1` marker or claim `boot_id` field; only the data root tolerance of AC-006 names the checkpoint file; `CODEX_CONTINUATION_OBSERVATIONS` still lists `predecessor_excluded`
  - visible_feedback: The texts about an unconfirmed older connection and a required computer restart are gone
  - observable_success: Search returns only the AC-006 tolerance and its test
  - required_evidence: Repository search, UI test, runtime integrity and package contents checks
- criterion_id: AC-008
  - working_mode: Codex Companion continuation
  - source_state: Launcher starts the MCP server
  - trigger: Executable claim written
  - expected_effective_state: Claim body equals the schema-1 body that main writes
  - observable_success: Claims carry no `boot_id` or `admission_protocol`
  - required_evidence: Launcher test reading a written claim
- criterion_id: AC-009
  - working_mode: Codex Companion continuation
  - source_state: Native transport probe source
  - trigger: Probe claims a published handoff
  - expected_effective_state: The probe passes the attempt id string to `claim`
  - observable_success: The probe call matches the store signature
  - required_evidence: Source review of `scripts/native-probes/codex-continuation-transport.mjs`; a native run is out of scope
- criterion_id: AC-010
  - working_mode: Plugin data root inspection and uninstall
  - source_state: Change committed on #84 and merged up into #85 and #86
  - trigger: Local suites and CI
  - expected_effective_state: Affected test suites, runtime integrity, package contents and compatibility checks pass; CI green on all three PRs
  - observable_success: Green local runs and green CI
  - required_evidence: Local command output recorded in CD+Tests evidence; CI status of the three PRs

## 6. Non-Goals

- No change to handoff phases, phase bounds, the activity lease or ordinary `continue_delivery`.
- No change to executable claim retention or cleanup; leftover schema-2 claims stay until normal retention removes them.
- No re-recording of the native Codex continuation qualification (follow-up on a native Codex host).
- No restructuring of the PR stack and no merge of any PR.
- The other hardening of dc68ef35 stays (publication wait, native MCP startup declaration, Codex origin probe, qualification structure).

## 7. Users And Roles

- Developers using the Codex Companion, in particular on Windows.
- Arndt Gold as repository owner and accountable decision owner for this slice.
- Maintainers of PR #84, #85 and #86.

## 8. Constraints

- Only unreleased code is removed; no released format changes (Brownfield Review, release evidence).
- The handoff record stays `schema_version: 2` at the same location; the 10-minute bound is unchanged.
- Launcher bootstrap must not import Core control-state modules (plugin MCP runtime test).
- Contract change chain: Copilot payload baseline, eval fingerprints and compatibility record are updated together.
- Merge-up uses merge commits only; no rebase or force push.

## 9. Evidence Requirements

- Core tests for AC-001 to AC-004 with real claim and record fixtures and a controlled clock.
- Launcher tests for AC-006 and AC-008.
- Companion UI test and repository search for AC-007.
- Existing dispatcher, MCP continuation and safety tests for AC-005.
- Build, runtime integrity, package contents and compatibility record and check for AC-010; CI status after merge-up.

## 10. Risks And Open Questions

- Residual risk accepted in the UR: a running development state of #84 with schema-1 records could start a second continuation within 10 minutes; revision checks keep Run data consistent.
- The native Codex continuation qualification becomes stale; re-record is a follow-up.
- Merge-up conflicts in baselines and compatibility records on #85 and #86.

## Approval Decisions

| Decision | Timing | Status | Resolution | Owner |
|---|---|---|---|---|
| Replace the boot boundary with the record version rule and accept the 10-minute residual risk for development states | before_prd | resolved | Owner chose "Ja, als AGDF-Run" on 2026-11-28 and approved the UR with this scope and risk | Arndt Gold |
| Keep the native qualification observation `predecessor_excluded` | before_prd | resolved | Owner decided "predecessor_excluded behalten" on 2026-11-28; applied as source revision aa3e1318 and approved in the revised UR | Arndt Gold |
| Admission signature after removal and location of the checkpoint file name constant | later_sd | deferred | SD fixes the reduced options and a local constant in the launcher | Arndt Gold |
| Handling of the removed boundary test in the CLI test script | later_tp | deferred | TP lists the test changes | Arndt Gold |

## 11. Next Step

Review and approve only with:

`Approval: PRD`

The approval confirms the specified behavior, scope and criteria and permits the SD step.

## AGDF Approval Summary (de; source=en)

- Ziel: „Fortsetzen“ im Codex-Begleiter funktioniert unter Windows, Linux und macOS ohne Neustart-Forderung, auch wenn Nachweise älterer AGDF-Versionen vorliegen; über einen Begleiter-Start entscheidet allein der Übergabe-Speicher.
- Umfang: Datensätze mit anderer `schema_version` als 2 (auch v1) sperren Begleiter-Starts für ihren Run, bis sie 10 Minuten alt sind, und werden dann entfernt. Boot-Grenze, Boot-ID-Leser samt Inventareinträgen, Boot- und Protokollfelder in den Claims, die Zustände `legacy`/`legacy_restart` und der README-Abschnitt entfallen; die Beobachtung `predecessor_excluded` bleibt. Datenwurzeln mit `executable-boot-boundary.json` bleiben deinstallierbar, die native Probe wird korrigiert. Umsetzung auf #84, danach Nachziehen nach #85 und #86.
- Entscheidungen: Ersatz durch die Versionsregel samt 10-Minuten-Restrisiko für Entwicklungsstände und das Beibehalten von `predecessor_excluded` sind durch dich entschieden; die Signatur der Zulassung und der Ort der Dateinamen-Konstante folgen im SD, die Teständerungen im TP.
- AC-001: Mit einem 0.32.0-Claim und ohne Boot-ID liefern Status, Reservierung und Veröffentlichung `ready` bzw. `pending`; kein `legacy_runtime`.
- AC-002: Mit Boot-ID dasselbe Ergebnis; die Boot-ID wird gar nicht mehr gelesen, eine Neustart-Forderung erscheint nicht.
- AC-003: Ein Schema-1-Datensatz sperrt Begleiter-Starts für seinen Run bis 10 Minuten und wird danach beim nächsten Zugriff entfernt.
- AC-004: Ein Schema-3- oder unbekannter Datensatz verhält sich genauso.
- AC-005: Gewöhnliches `continue_delivery` bleibt von allen Datensätzen unberührt.
- AC-006: Eine Datenwurzel mit `mcp/executable-boot-boundary.json` gilt weiter als eigen und lässt sich deinstallieren.
- AC-007: Keine Zustände `legacy`/`legacy_restart`, kein Boot-Modul, kein Boot-ID-Leser, kein `codex-shared-v1`, kein Claim-Feld `boot_id`; nur die Toleranz aus AC-006 nennt die Checkpoint-Datei; `predecessor_excluded` bleibt in der Beobachtungsliste.
- AC-008: Der Starter schreibt Claims wieder im Schema-1-Format von main.
- AC-009: Die native Probe übergibt die Attempt-ID als Text an `claim`.
- AC-010: Betroffene Tests, Laufzeit-Integrität, Paketinhalt und Kompatibilität sind lokal grün, die CI auf #84, #85 und #86 nach dem Nachziehen ebenfalls.
