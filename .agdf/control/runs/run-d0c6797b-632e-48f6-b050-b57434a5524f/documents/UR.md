# UR: Fix PR 89 CI package inventory and MCP definition budgets

Status: draft
Gate: UR
Gate approval: open
Requirements clarification: complete
Preview requirement: none
Date: 2026-12-04
Owner: repository owner (PR 89)

## 1. Problem

The CI of PR 89 (branch `codex/companion-revision-approval`) is red on its original head `e8d43c84` and on the review-fix head `d9ef2b2b`. Three checks fail for reasons that PR 89 introduced, independent of the review fixes:

1. `packages/cli/scripts/package-contents-test.js` pins the exact companion module inventory per package profile. PR 89 added `packages/core/lib/companion/codex-chat-delivery.js` and `event-label.js` without updating the expected lists. The cockpit profiles now carry both modules and the Copilot core profile carries `event-label.js` (consistent with the projection rules in `scripts/core-projection.mjs`), so the Archives and Packages jobs fail.
2. `packages/mcp-server/test/prepared-call-transport.test.js:58` checks the aggregate size of the published MCP command definitions plus decision definitions against `RUN_COMMAND_LIMITS.aggregate_definition_bytes` (28672). PR 89 grew `agdf_prepare` by 1040 bytes and `agdf_revise` by 917 bytes for candidate presentation and revision review; the published total is now 30595 bytes. `main` was already at 28638 bytes.
3. `packages/mcp-server/test/run-command.test.js:178` checks that the raw command group definitions stay within 24576 bytes; they are now 26384 bytes (24427 on `main`).

## 2. Goal

The PR 89 CI checks that fail for these three reasons pass again, with an inventory that matches the intended package profiles and definition budgets that are raised deliberately and documented instead of silently exceeded.

## Affected Users

- Maintainers and reviewers who need a green CI to merge PR 89.
- MCP hosts that receive the published tool definitions (context budget).

## 3. Scope

- Update the expected companion module lists in `package-contents-test.js`: add `event-label.js` to the core list and `codex-chat-delivery.js` to the cockpit list.
- Raise the aggregate MCP definition budget `RUN_COMMAND_LIMITS.aggregate_definition_bytes` from 28672 to 30720 bytes (next 2 KiB step) and the raw group total in `run-command.test.js` from 24576 to 26624 bytes, with a code comment naming the candidate revision growth. Per-group limits stay unchanged.
- Re-run the affected tests and the payload and compatibility evidence chain (`build:prepare`, `compatibility:record`), then deliver local commits on the PR 89 branch. Push only after a separate explicit owner decision.

## 4. Non-Goals

- No restructuring or shortening of MCP tool definitions or descriptions.
- No change to package projection rules or to which modules ship in which profile.
- No fix for unrelated CI failures that may appear in jobs still pending; those are reported, not changed.
- No push, merge or PR comment without a separate owner decision.

## 5. Acceptance Signals

- `package-contents-test.js` passes for all three profile roots.
- `prepared-call-transport.test.js` and `run-command.test.js` pass, with the measured totals (30595 published, 26384 raw) below the new limits.
- `run-command-contract-test.js` and `decision-action-test.js` still pass.
- `compatibility:check` passes after re-recording.
- CI on the new head no longer fails for these three reasons.

## 6. Existing Source Of Truth

- `packages/cli/scripts/package-contents-test.js`, `scripts/core-projection.mjs`.
- `packages/core/lib/control-state/run-command-schema.js` (`RUN_COMMAND_LIMITS`), its runtime uses in `packages/cli/lib/mcp-protocol-runtime.js` and `mcp-decision-protocol.js`.
- `packages/mcp-server/test/prepared-call-transport.test.js`, `run-command.test.js`; `packages/core/test/run-command-contract-test.js`, `decision-action-test.js`.
- CI runs 47059512216 (`e8d43c84`) and 47290979665 (`d9ef2b2b`).

## 7. Risks And Unknowns

- Raising the budgets accepts about 2 KB more tool definition text in host context; the margin after the change is small (125 bytes published, 240 bytes raw), so the next growth will need another deliberate decision.
- MCP jobs of run 47290979665 were still pending when this UR was written; further failures may appear and stay out of scope.

## 8. Next Step

Review this UR and approve only with:

`Approval: UR`

After approval, Brownfield Review routes the correction work. No preview is required.

## AGDF Approval Summary (de; source=en)

- Ziel: Die drei CI-Prüfungen, die PR 89 selbst rot gemacht hat, laufen wieder durch. Die Modulliste passt zu den Paketprofilen, und die Größenbudgets der MCP-Tool-Definitionen werden bewusst und dokumentiert angehoben statt stillschweigend überschritten.
- Problem: Der Paketinhalt-Test kennt die neuen Begleiter-Module codex-chat-delivery.js und event-label.js nicht. Die veröffentlichten MCP-Definitionen sind mit 30.595 Byte über dem Gesamtbudget von 28.672 Byte, die rohen Gruppendefinitionen mit 26.384 Byte über 24.576 Byte. Ursache sind die PR-Erweiterungen in agdf_prepare und agdf_revise.
- Umfang: Modullisten im Test ergänzen. Gesamtbudget auf 30.720 Byte und die Testgrenze für die Rohdefinitionen auf 26.624 Byte anheben, jeweils mit Begründung im Code. Tests und Nachweiskette neu laufen lassen. Lokale Commits auf dem PR-Branch, Push erst nach gesonderter Entscheidung.
- Nicht enthalten: Kein Kürzen oder Umbauen der Tool-Definitionen, keine Änderung der Paketprofile, keine Korrektur anderer, noch unbekannter CI-Fehler, kein Push ohne Entscheidung.
- Abnahmesignale: Paketinhalt-Test, die beiden MCP-Budgettests, der Vertrags- und der Entscheidungstest sowie compatibility:check laufen durch. Die CI scheitert auf dem neuen Stand nicht mehr an diesen drei Ursachen.
- Risiken: Hosts erhalten rund 2 KB mehr Tool-Definition im Kontext. Der verbleibende Puffer ist klein (125 bzw. 240 Byte). Noch laufende CI-Jobs können weitere Fehler zeigen.
- Nächster Schritt: UR prüfen und mit `Approval: UR` freigeben; danach folgt der Brownfield Review.
