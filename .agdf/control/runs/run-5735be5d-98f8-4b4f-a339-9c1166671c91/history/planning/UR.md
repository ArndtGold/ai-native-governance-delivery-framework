# UR: Close the remaining gaps in Companion turn activity

Planning schema: planned-ur-v1
Planning id: plan-ab85b076-4f43-4fa3-bd7f-3420717cfa2c
Planning priority: normal

Status: draft
Gate: UR
Gate approval: open
Requirements clarification: complete
Preview requirement: none
Date: 2026-11-17
Owner: Maintainer

## 1. Problem

PR #80 introduced shared, scoped turn activity ("One moment" / "Einen Augenblick") for the Claude Code
Companion pane and the Codex Cockpit Companion card. Its review on 2026-11-17 found 15 defects; 13 were fixed
on the PR branch. The concept itself still has limits in which the display disagrees with the actual agent
state, and parts of the implementation are structurally fragile or unverified:

- Activity is bound to the dispatch revision. Any recording during the same turn (evidence, a draft) changes
  the Run revision, so the display falls back to "next up, tell me to continue" while the agent still works,
  until the next `continue_delivery` dispatch.
- Codex has no liveness signal beyond `PostToolUse` of `agdf_dispatch`. Activity expires 30 s after the last
  dispatch, so long Codex turns show a resting state while Codex works.
- A Claude main turn that starts any subagent stays ineligible for its whole duration, including dispatches made
  after the subagent ended.
- At most 12 dispatches per turn are observed. A later dispatch that hands the step to a human can be ignored,
  so "working" stays visible until the turn ends.
- The planned-UR display treats every main turn as drafting (no dispatch correlation) and ignores a stale
  snapshot, unlike the Run path.
- A missed main-turn end leaves a stale working or drafting state and makes the next turn ineligible.
- Host assumptions are not natively verified: the Claude `tool.call` event and result shape, Codex `PostToolUse`
  always preceding `Stop` of the same turn, and the 3 s Codex hook timeout on a cold Windows start.
- Structure: the Codex hook profile is written out twice (build script and runtime integrity check); Core loads the
  activity policy from a Claude host template through a top-level-await dynamic import; the owned-lock wait loop
  exists twice (journal and activity store); on Windows the activity store read follows symlinks.
- Tests and process: the UI test returns activity on a freshness response with `data: null`, although the server
  attaches activity only to responses with data; raising the exact Copilot payload baseline is a manual step
  without guidance in the failure; the worktree setup order (MCP server install after `build:prepare`) is
  undocumented.

## 2. Goal

The Companion shows confirmed work for exactly as long as AGDF work for the shown Run (or planned UR) and gate is
in progress, on Claude Code and Codex alike, and clears it on turn end, interruption, a hand-off to a human or a
gate change. The concept limits listed above are resolved rather than documented. The behaviour rests on one
host-neutral activity policy, natively verified host assumptions and tests that use the real response shapes.

## Affected Users

- The maintainer and AGDF users who follow delivery in the Claude Code Companion pane or the Codex Cockpit
  Companion card.
- Contributors who maintain the Companion, the Cockpit, packaging and runtime integrity checks.

## 3. Scope

A. Resolve the concept limits

1. Same-turn revisions: confirmed work stays visible while the same host turn records new revisions of the same
   Run at the same gate. It ends when the gate changes, the Run completes or becomes blocked, a later dispatch in
   the turn hands the step to a human or returns no agent work, or the turn ends or is interrupted. A revision
   recorded by another turn never continues it.
2. Codex turn lifetime: confirmed Codex work lasts until the native turn end (`Stop`) or interruption, as on
   Claude Code, instead of a fixed 30 s after the last dispatch. A lost terminal event is bounded: the next turn
   of the same Codex session retires earlier turns, and a long safety bound ends abandoned work. No hook runs on
   every tool call.
3. Subagents: a main turn regains eligibility as soon as every subagent it started has ended. Subagent dispatches
   never count as main-turn work, and a subagent whose end is never reported cannot block later turns.
4. Hand-off always wins: a later dispatch that hands the step to a human or returns no agent work always ends
   displayed work, however many dispatches the turn has made.
5. Planned URs: "drafting" appears only for confirmed planned-UR authoring of that planning entry (a dispatch
   correlated by its plan id), honours a stale snapshot like the Run path, and ends like Run work.
6. Missed turn end: a new main turn retires every earlier unfinished main turn of the same conversation (Claude
   Code) or session (Codex); the new turn is judged on its own.
7. Gates that show work: every continuation phase in which Core hands the agent work on the current gate,
   including Mode/Slice Decision, CR, QA and OR artefact preparation, Quick Task and Verified Change execution
   and OR closeout. A phase that waits for a human answer (for example TP clarification) shows no work.

B. Native verification of host assumptions

8. Claude Code (Windows): `tool.call` event and result shape, the conversation and root read beside the call, a
   junction project root, in-turn renewal and the behaviours of A.
9. Codex Desktop: hook order `PostToolUse` before `Stop`, `Interrupt` handling, turn and session identity for
   retiring earlier turns, and hook runtime against its timeout on a cold Windows start.

C. Structure

10. One source for the Codex hook profile, used by the package build and the runtime integrity check.
11. A host-neutral owner for the activity policy, projected into the Claude Companion, so Core no longer imports a
    Claude host template through a dynamic top-level-await import.
12. One owned-lock wait helper shared by the Companion journal and the activity store.
13. Symlink-safe reads of the activity store on Windows.

D. Tests and process

14. UI tests use the real freshness shape, and a test proves that the server attaches activity to freshness
    responses.
15. The Copilot payload baseline stays exact without reserve; its growth failure names the reviewed tool and the
    command that raises it with a rationale.
16. Documented worktree setup order for local verification.

## 4. Non-Goals

- No change to gate semantics, approvals or delivery authority; activity stays display-only and never authorizes.
- No hook on every Codex tool call and no polling of host processes.
- No new host surfaces beyond Claude Code and Codex; no Copilot Companion.
- No reserve in the Copilot payload baseline.
- No rework of the PR #80 review fixes unless a scope item requires it.

## 5. Acceptance Signals

- Each item in A has a reproducible scenario (automated test, and a recorded native observation where a host
  event is involved) that shows work during confirmed activity, keeps it across same-turn recordings, clears it on
  turn end, interruption, hand-off and gate change, and never shows it for another Run, planning entry or gate.
- A Codex turn longer than 30 s keeps showing work until `Stop` or interruption, without a per-tool hook.
- Native observation records exist for Claude Code on Windows and Codex Desktop for every assumption in B.
- The build and the integrity check derive the Codex hook profile from one source; Core loads the activity policy
  without a dynamic import of a host template.
- The decisions in A7 and D15 are reflected in tests or checks.

## 6. Existing Source Of Truth

- `plugins/agdf/host-templates/claude/companion/activity.mjs`, `register.mjs`, `view.mjs`, `run-state.mjs`
- `plugins/agdf/host-templates/codex/companion-activity.mjs`
- `packages/core/lib/companion/codex-activity.js`, `run-view.js`, `journal.js`; `packages/core/lib/owned-file-lock.js`
- `packages/core/lib/control-inspect/cockpit-session.js`; `packages/core/lib/skill-dispatch/service.js` and
  `compact-continuation.js` (continuation phases); the planned-UR definition dispatch (`planned_ur_definition`)
- `packages/control-ui/src/App.tsx`, `packages/control-ui/src/mcp/CompanionCard.tsx`,
  `packages/control-ui/test/companion-reading.test.tsx`
- `scripts/sync-package-assets.js`, `scripts/core-projection.mjs`, `plugins/agdf/scripts/check-runtime-integrity.mjs`
- `plugins/agdf/meta/copilot-payload-baseline.json`, `scripts/payload-budget.js`,
  `scripts/public-plugin/copilot-profile.js`
- Host compatibility evidence under `docs/compatibility/` and `evals/host-compatibility/`
- PR #80 (`agdf/shared-companion-activity`) and its review of 2026-11-17

## 7. Risks And Unknowns

- Same-turn attribution of a new revision needs a reliable link between the turn and the recording; Brownfield
  Review and SD must decide whether hosts observe the recording calls or Core reports the recording origin.
- Codex session and turn identifiers must be stable enough to retire earlier turns; this needs native evidence.
- The safety bound for abandoned Codex work trades a stale display against cutting off very long turns.
- Moving the activity policy changes projection, package inventories, the Copilot baseline and compatibility
  evidence.
- Native host behaviour may differ from the fake hosts; native evidence from before the PR #80 fixes is stale.

## 8. Next Step

Start a Run from this planned UR when the work should begin, then review the UR there and approve only with:

`Approval: UR`

This planned UR starts no Run by itself.

## AGDF Approval Summary (de; source=en)

- Problem: Nach PR #80 und dessen Review-Fixes hat das Konzept der Companion-Aktivität weiterhin Grenzen: Die Anzeige verschwindet bei Aufzeichnungen im selben Turn, endet in Codex 30 s nach dem letzten Dispatch, sperrt Turns mit Subagents komplett, kann eine Übergabe an einen Menschen nach 12 Dispatches übersehen, zeigt bei geplanten URs jeden Turn als Entwurfsarbeit und bleibt nach einem fehlenden Turn-Ende hängen. Dazu kommen ungeprüfte Host-Annahmen, doppelte Definitionen und Testlücken.
- Ziel: Die Companion zeigt bestätigte Arbeit genau so lange, wie AGDF-Arbeit für den angezeigten Run oder geplanten UR und das Gate läuft, in Claude Code und Codex gleichermaßen, und beendet sie bei Turn-Ende, Abbruch, Übergabe an einen Menschen oder Gate-Wechsel; die Konzeptgrenzen werden aufgelöst, die Regeln liegen hostneutral an einer Stelle, die Host-Annahmen sind nativ geprüft.
- Betroffene: Maintainer und AGDF-Nutzer, die die Lieferung im Claude-Companion-Bereich oder in der Codex-Companion-Karte verfolgen, sowie Beitragende an Companion, Cockpit, Paketbau und Integritätsprüfung.
- Umfang: Arbeit bleibt bei Revisionen desselben Turns sichtbar; Codex hält die Anzeige bis Stop oder Abbruch, ein neuer Turn derselben Sitzung und eine lange Sicherheitsgrenze räumen verwaiste Arbeit ab; ein Turn wird nach Ende aller Subagents wieder berücksichtigt; eine Übergabe an einen Menschen beendet die Anzeige immer; geplante URs zeigen Entwurfsarbeit nur bei bestätigtem Dispatch für genau diesen Eintrag; ein neuer Turn räumt frühere unbeendete Turns ab; alle Phasen mit Agentenarbeit am aktuellen Gate zeigen Arbeit, Phasen mit Warten auf eine menschliche Antwort nicht. Dazu native Prüfung in Claude Code unter Windows und Codex Desktop, eine Quelle für das Codex-Hook-Profil, hostneutrale Aktivitätsregeln ohne dynamischen Import, gemeinsamer Sperr-Warte-Helfer, symlinksicheres Lesen unter Windows, Tests mit der echten Freshness-Form, exakte Copilot-Baseline mit Hinweis auf das Anhebe-Werkzeug und dokumentierte Worktree-Reihenfolge.
- Nicht-Ziele: Keine Änderung an Gates, Freigaben oder Lieferberechtigung; kein Hook auf jeden Codex-Tool-Aufruf und kein Abfragen von Host-Prozessen; keine weiteren Hosts und keine Copilot-Companion; keine Reserve in der Copilot-Baseline; keine erneute Überarbeitung der PR-#80-Fixes ohne Anlass aus dem Umfang.
- Akzeptanz: Jeder Punkt aus Teil A hat ein reproduzierbares Szenario per Test und, wo ein Host-Ereignis beteiligt ist, per nativer Beobachtung; ein Codex-Turn über 30 s zeigt bis Stop oder Abbruch Arbeit ohne Hook pro Tool-Aufruf; native Nachweise für Claude Code unter Windows und Codex Desktop liegen vor; Paketbau und Integritätsprüfung nutzen eine gemeinsame Hook-Quelle; der Core lädt die Aktivitätsregeln ohne dynamischen Import einer Host-Vorlage.
- Quellen: Companion-Vorlagen für Claude und Codex, Core-Module für Aktivität, Run-View, Journal, Sperren, Cockpit-Session und Dispatch-Phasen einschließlich des Dispatches für geplante URs, Control-UI-App und Companion-Karte, Paket-, Integritäts- und Baseline-Skripte, Kompatibilitätsnachweise sowie PR #80 mit Review vom 2026-11-17.
- Risiken: Die Zuordnung einer neuen Revision zum selben Turn braucht eine verlässliche Verbindung zwischen Turn und Aufzeichnung, über die Brownfield Review und SD entscheiden; Codex-Sitzungs- und Turn-IDs müssen nativ als stabil belegt werden; die Sicherheitsgrenze für verwaiste Codex-Arbeit wägt veraltete Anzeige gegen das Abschneiden sehr langer Turns ab; die Verlagerung der Regeln berührt Projektion, Paketlisten, Baseline und Nachweise; natives Verhalten kann von den Fake-Hosts abweichen.
- Nächster Schritt: Einen Run aus diesem geplanten UR starten, wenn die Arbeit beginnen soll, und den UR dort prüfen und mit `Approval: UR` freigeben.
