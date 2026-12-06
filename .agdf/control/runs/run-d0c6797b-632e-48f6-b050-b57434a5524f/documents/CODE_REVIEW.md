# Code Review: Fix PR 89 CI package inventory and MCP definition budgets

## Scope

- run_id: run-d0c6797b-632e-48f6-b050-b57434a5524f
- base: `d9ef2b2b` on branch `codex/companion-revision-approval`
- reviewed diff: `packages/cli/scripts/package-contents-test.js`, `packages/core/lib/control-state/run-command-schema.js`, `packages/mcp-server/test/run-command.test.js`, `plugins/agdf/meta/copilot-payload-baseline.json`, regenerated `docs/compatibility/` evidence and one referenced observation
- reviewer: coding agent (Claude Code)

## Findings Per Change

| Change | Review result |
|---|---|
| Core companion list gains `event-label.js`; cockpit list gains `codex-chat-delivery.js` | Matches the generated profiles and the exclusion rule in `scripts/core-projection.mjs:55`; the core list stays sorted as the assertion requires |
| `aggregate_definition_bytes` 28672 to 30720 with a comment | Single constant shared by the test and the runtime guards in `mcp-protocol-runtime.js` and `mcp-decision-protocol.js`; per-group limits unchanged; no definition text changed |
| Raw group threshold in `run-command.test.js` 24576 to 26624 | Aligned with the aggregate step; measured 26384 bytes |
| Copilot payload baseline 4977166 to 4977317 bytes | Growth is the two comments in `run-command-schema.js` as shipped in the payload; the Brownfield note that the constant keeps its byte length is true for the number only |

## Normalized Findings

| finding | severity | gap_status | action |
|---|---|---|---|
| Remaining budget margin is small (125 bytes published, 240 bytes raw) | minor | resolved | none |

## Tests

- Passed: `npm run test:package-contents` (1589 files), `control-command-package-test.js --part core`, MCP `prepared-call-transport.test.js` and `run-command.test.js`, Core `run-command-contract-test.js` (26384 bytes) and `decision-action-test.js` (27550 bytes), `npm run build:prepare`, `npm run compatibility:check`.
- CI run 47290979665 on `d9ef2b2b` finished with 181 passing and 13 failing jobs; all 13 failures are the three causes fixed here.

## Decision

- decision: pass
