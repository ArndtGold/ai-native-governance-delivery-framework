# OR: Fix PR 89 CI package inventory and MCP definition budgets

Gate: OR
Type: Orchestration Report
Report mode: OR-lite
Status: done

- run_id: run-d0c6797b-632e-48f6-b050-b57434a5524f

## Result

The three CI failures that PR 89 introduced are corrected in the worktree of branch `codex/companion-revision-approval` (base `d9ef2b2b`):

1. `packages/cli/scripts/package-contents-test.js` expects `event-label.js` in the core companion profile and additionally `codex-chat-delivery.js` in the cockpit profiles, matching `scripts/core-projection.mjs`.
2. `RUN_COMMAND_LIMITS.aggregate_definition_bytes` is raised from 28672 to 30720 bytes with a comment naming the candidate revision growth; per-group limits are unchanged and no definition text changed.
3. The raw group threshold in `packages/mcp-server/test/run-command.test.js` is raised from 24576 to 26624 bytes.

The Copilot payload baseline moved from 4977166 to 4977317 bytes for the two comments, and the host compatibility evidence was re-recorded.

## Evidence

- Code Review: `.agdf/control/runs/run-d0c6797b-632e-48f6-b050-b57434a5524f/documents/CODE_REVIEW.md`, decision pass.
- Passing locally: `npm run test:package-contents`, `control-command-package-test.js --part core`, MCP `prepared-call-transport.test.js` (published 30595 bytes) and `run-command.test.js` (raw 26384 bytes), Core `run-command-contract-test.js` and `decision-action-test.js`, `npm run build:prepare`, `npm run compatibility:check`.
- CI run 47290979665 on `d9ef2b2b`: 181 passing and 13 failing jobs, all 13 from the three causes corrected here.

## Risk

- Low. The budget margin is small (125 bytes published, 240 bytes raw); the next definition growth will fail loudly and need a new decision.
- Not verified here: the full CI on the new head; it runs only after a push.

## Next Step

Owner decision on committing these changes on `codex/companion-revision-approval` and pushing them to PR 89. No VCS action has been taken.
