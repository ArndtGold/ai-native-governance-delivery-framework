# PRD: Companion activity structure slice

Status: draft
Gate: PRD
Gate approval: open
Based on: UR
Date: 2026-11-17
Owner: Maintainer
Traceability contract: criteria-chain-v1

## 1. Product Scope

This PRD covers the first slice of the approved UR "Close the remaining gaps in Companion turn activity": the
structural items C10 to C13, selected as `structured_slice` in the Brownfield Review of this Run.

1. One source for the Codex Companion hook profile (the `PostToolUse`, `Stop` and `Interrupt` observer entries with
   their command, Windows command, timeout, matcher and status labels), read by both the package build and the
   runtime integrity check.
2. One host-neutral owner for the activity policy (work binding, update, renewal, matching, selection and
   quarantine rules). Core loads it without a dynamic import of a Claude host template; the Claude Companion and
   the Control UI receive it while the Claude Companion still imports no Core module.
3. One owned-lock wait helper with a bounded wait for a live owner, shared by the Companion journal reservations and
   the Codex activity store.
4. Reads of the Codex activity store that never follow a symbolic link or junction on any platform, including
   Windows.

The visible behaviour of the Claude Companion pane and the Codex Cockpit Companion card does not change.

## 2. UX Intent And Success

- ui_ux_impact: none
- ux_intent_definition: not_applicable, because the Brownfield Review classified this slice with `ui_ux_impact: none`
  and no user-facing capability, state, feedback or recovery behaviour changes.
- primary_user_intent: Contributors change the activity policy, the Codex hook profile and the store handling in
  one place each, without keeping parallel copies in sync by hand.
- success_signal: Each structure exists once, and every existing display test passes unchanged.
- primary_decision_or_action: not_applicable, because the slice adds no user decision or action.

## 3. Working Modes And Effective State

| working_mode | effective_state | visible_state_types | effective_state_authority | primary_state_presentation_owner |
|---|---|---|---|---|
| not_applicable: no user-relevant working mode changes | unchanged | unchanged | Core control and the existing host observers (unchanged) | Claude Companion pane and Codex Cockpit Companion card (unchanged) |

## 4. Activation, Blockers, Recovery And Transitions

- activation_and_deactivation: not_applicable, because activation of the Companion and of the Codex hooks is unchanged.
- blockers_and_visible_next_actions: not_applicable, because no new blocker or next action becomes visible.
- recovery_paths: An unreadable or linked activity store stays unreadable without being overwritten through a
  link; the existing quarantine recovery for invalid store content stays unchanged.
- relevant_state_transitions: not_applicable, because no visible state transition changes.

## 5. Acceptance Criteria

- criterion_id: AC-001
  - working_mode: not_applicable (build and runtime integrity check)
  - expected_effective_state: The package build and the runtime integrity check derive the Codex Companion hook
    profile from one source, and the repository holds no second literal copy of it.
  - observable_success: Changing the single hook profile source changes the generated `hooks/codex.json` and the
    integrity expectation together; the integrity check passes on the source and on the built runtime.
  - blocker_failure_behavior: A generated `hooks/codex.json` that deviates from the source is rejected by the
    integrity check.
  - required_evidence: Repository search for the profile definition; runtime integrity layout test; built-runtime
    integrity check; a negative case with a deviating `hooks/codex.json`.
- criterion_id: AC-002
  - working_mode: not_applicable (module ownership)
  - expected_effective_state: The activity policy has exactly one canonical source outside the Claude host templates.
    Core loads it through a static import, without a top-level-await dynamic import or a binding to a host-template
    path. The Claude Companion and the Control UI use the same policy, and the Claude Companion imports no Core module.
  - observable_success: A change to the canonical policy reaches Core, the generated Claude Companion and the Control
    UI build; any copy that differs from the canonical source fails a check.
  - blocker_failure_behavior: A stale or edited copy of the policy is detected by an automated check instead of
    shipping silently.
  - required_evidence: Code inspection of the imports; Claude Companion integrity test (no Core import); drift check
    test; package contents test; host compatibility record and check.
- criterion_id: AC-003
  - working_mode: not_applicable (local file locking)
  - expected_effective_state: The Companion journal reservations and the Codex activity store use one owned-lock wait
    helper that waits a bounded time while the lock owner is live and gives up afterwards.
  - observable_success: Both callers use the same helper; each keeps its current result when the wait ends (the journal
    reservation returns false, the activity observation records nothing).
  - blocker_failure_behavior: A lock held by a live owner beyond the bound ends the attempt without waiting further
    and without reclaiming the lock.
  - required_evidence: Unit test of the helper with a live and an abandoned owner; existing journal and Codex activity
    tests.
- criterion_id: AC-004
  - working_mode: not_applicable (activity store read)
  - expected_effective_state: Reading the Codex activity store never follows a symbolic link or junction on any
    platform, including Windows where `O_NOFOLLOW` is unavailable.
  - observable_success: With the store path replaced by a link, no activity is read and no observation writes through
    the link.
  - blocker_failure_behavior: A linked store is treated as unreadable; it is neither followed nor overwritten.
  - required_evidence: Test with a linked store on each platform that permits link creation (a skipped case states the
    missing privilege); code inspection of the Windows path.
- criterion_id: AC-005
  - working_mode: not_applicable (regression guard)
  - expected_effective_state: The visible Companion and Cockpit behaviour and the activity store format are unchanged.
  - observable_success: The existing activity policy, Codex store, Claude adapter, Claude Companion, Cockpit session and
    Control UI tests pass, changing only assertions about file locations; all host compatibility scenarios pass.
  - blocker_failure_behavior: Any changed display expectation stops the slice for review.
  - required_evidence: Test runs of the named suites; `npm run compatibility:record` and `npm run compatibility:check`;
    package contents and Copilot profile tests.

## 6. Non-Goals

- UR parts A (concept limits), B (native host verification) and D (tests and process) are not part of this slice.
- No change to the visible Companion or Cockpit behaviour, the activity store format, the hook events or their timing.
- No change to gate semantics, approvals or delivery authority.
- No new host surface and no Copilot Companion.

## 7. Users And Roles

- Contributors who maintain the Companion, the Codex hook, the Cockpit, packaging and the runtime integrity check use
  the single sources.
- The maintainer decides scope and approves this PRD (Owner: Maintainer).
- Users of the Companion pane and the Cockpit card are not affected.

## 8. Constraints

- The Claude Companion imports no Core module (SDD-010); it reads Run state only through the runtime command.
- The runtime integrity check must keep running inside an installed plugin with only the files that plugin ships.
- The Copilot payload baseline stays exact without reserve; a growth needs a reviewed bump with rationale.
- Host compatibility evidence is re-recorded after source changes (`npm run compatibility:record`).
- The slice builds on the PR #80 code line, which the governance checkout does not contain yet.

## 9. Evidence Requirements

- Test runs: activity policy, Codex store, Cockpit session, Claude adapter, Claude Companion, parity and integrity,
  runtime integrity layout, portable plugin, package contents, Copilot profile, Control UI suite and typecheck.
- Runtime integrity check on the source plugin and on the built runtime.
- `npm run compatibility:record` and `npm run compatibility:check` with all scenarios passing.
- Repository search results showing one definition each for the hook profile and the activity policy.

## 10. Risks And Open Questions

- Moving the policy changes generated file locations; package inventories, the compatibility manifest entry and the
  Copilot baseline must follow (TP).
- File symlinks need a privilege on Windows; link tests may be skipped locally and rely on CI platforms (TP).

## Approval Decisions

| Decision | Timing | Status | Resolution | Owner |
|---|---|---|---|---|
| Scope of the first slice | before_prd | resolved | Structure items C10 to C13 only; parts A, B and D follow in later slices (maintainer choice of 2026-11-17) | Maintainer |
| Canonical location of the activity policy and its projection into the Claude Companion | later_sd | deferred | Decided in SD under the constraint that the Claude Companion imports no Core module | SD author |
| Single source location of the Codex hook profile | later_sd | deferred | Decided in SD so the shipped integrity check and the build both read it | SD author |
| Branch that carries the slice | later_tp | deferred | Decided in TP: the PR #80 branch or a branch stacked on it | TP author |

## 11. Next Step

Present this PRD only after every `before_prd` row is `resolved` with a concrete answer and
the named PRD Owner is filled. Then review and approve only with:

`Approval: PRD`

The approval confirms the specified behavior, scope and criteria and permits the existing SD step.

## AGDF Approval Summary (de; source=en)

- Ziel: Die Aktivitätsregeln, das Codex-Hook-Profil, das Warten auf eine belegte Sperre und das sichere Lesen des Aktivitätsspeichers existieren jeweils genau einmal, ohne dass sich das sichtbare Verhalten von Companion und Cockpit ändert.
- Umfang: Erster Slice des UR mit den Strukturpunkten C10 bis C13: eine Quelle für das Codex-Hook-Profil für Paketbau und Integritätsprüfung, ein hostneutraler Ort für die Aktivitätsregeln ohne dynamischen Import einer Claude-Vorlage, ein gemeinsamer Helfer für begrenztes Warten auf eine Sperre und Lesen des Codex-Aktivitätsspeichers ohne Folgen von Symlinks oder Junctions auch unter Windows. Die UR-Teile A, B und D folgen in späteren Slices.
- Entscheidungen: Der Umfang ist auf C10 bis C13 festgelegt (Maintainer, 2026-11-17); der Ort der Aktivitätsregeln und des Hook-Profils wird im SD entschieden, der Branch für die Umsetzung im TP.
- AC-001: Paketbau und Integritätsprüfung leiten das Codex-Hook-Profil aus einer Quelle ab; eine abweichende hooks/codex.json wird abgelehnt.
- AC-002: Die Aktivitätsregeln haben genau eine kanonische Quelle außerhalb der Claude-Vorlagen, der Core lädt sie statisch, die Claude-Companion importiert weiterhin kein Core-Modul, und jede abweichende Kopie fällt in einer Prüfung auf.
- AC-003: Journal-Reservierungen und Codex-Aktivitätsspeicher nutzen einen gemeinsamen Helfer, der begrenzt auf einen lebenden Sperrinhaber wartet und danach mit dem bisherigen Ergebnis aufgibt.
- AC-004: Der Codex-Aktivitätsspeicher wird auf keiner Plattform über einen Symlink oder eine Junction gelesen oder beschrieben, auch nicht unter Windows.
- AC-005: Sichtbares Verhalten und Speicherformat bleiben unverändert; die bestehenden Tests und alle Kompatibilitätsszenarien laufen ohne geänderte Verhaltenserwartungen durch.
