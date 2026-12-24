# Code Review: Fix Windows document links in review cards and show a waiting revision in the Claude companion

## Scope

- run_id: run-482c2f2b-60dd-4683-92fb-c464337ee8a0
- base: working tree on main at 20e29bb4 with the uncommitted fixes of run-50ea0f4f-4d5e-42e6-b99d-c1de367db8ac and run-ba8f2abe-3824-4feb-8c9d-7b03d8dadd18
- reviewed diff of this Run: `packages/core/lib/control-state/run-presentation-render.js`, `plugins/agdf/host-templates/claude/companion/run-state.mjs` and `view.mjs`; the tests `packages/cli/scripts/artifact-language-test.js`, `claude-companion-test.js`, `claude-companion-adapter-test.js`, `packages/core/test/status-card-golden-test.js`, `packages/control-ui/test/presentation-markdown.test.tsx`; the derived files `plugins/agdf/meta/copilot-payload-baseline.json`, `docs/compatibility/` and one host compatibility observation
- reviewer: Claude (agent); read of the complete diff of this Run and of every changed function with its callers

## Correctness

| Part | Change | Review result |
|---|---|---|
| Document link of the review card | Link target written by `markdownFilePath` | Same rule as the two preview links; label, place and text are unchanged. A path with an angle bracket or line break is refused earlier by `resolvedArtefactFile` |
| Link in the notice about a missing summary | Same helper | Shown to authors only; the reason text and the required section are unchanged |
| Waiting revision | `withWaitingRevision` gives the Run entry the approval state once, while the snapshot is built | Pane, terminal text, status line and toast logic read the same entry, so they cannot disagree. Runs and events come from one read; events are read first, so a decision in between changes `revision_id` and ends the wait |
| Ways out | Newest event of the same Run only, bound to the current revision | Approval, refused reply, further change, ordinary approval request, newer revision, incomplete event and unreadable history each return exactly the ordinary view |
| Running turn | The state comes from the event history of the read, not from the pane's list, which each main-loop turn clears | The decision stays visible while Claude waits for the reply in the same turn |
| Wording | `turnOf` uses the existing event text with document name and version | No new localized text |
| Toast | The event's own toast is raised once; the state toast of the same read stays suppressed | Covered in the adapter test |

## Normalized Findings

| finding | severity | gap_status | action |
|---|---|---|---|
| The header comment of `run-state.mjs` still said that every state comes from the status card evaluator | minor | resolved | none |

## Limits

- After a refused reply the companion shows the ordinary step although the revised version still waits. This is the approved rule of the UR and the rule of the Codex card.
- If a person drops the revised version without a recorded decision, the companion keeps asking until the next recorded event of the Run.

## Tests

- Proof on the unchanged code: the new cases in `claude-companion-test.js`, `claude-companion-adapter-test.js` and `artifact-language-test.js` fail there and pass with the change.
- Proof for the second link: with only that line reverted, `artifact-language-test.js` fails on the recovery text.
- Core and CLI: 131 of 134 test files pass on Windows with Node 22. `project-initialization-test.js`, `history-read-bounds-test.js` and `cockpit-draft-check-test.js` stop with `EPERM` because this Windows account may not create symbolic links.
- Control UI: 472 of 472 tests and the type check pass. In an earlier run beside other suites one test of `companion-reading.test.tsx` missed its one second wait; it passed three times alone and in the repeated full run.
- MCP server: 11 of 12 test routes pass. `test:performance` fails on this machine: cold start p95 3021 ms and 3295 ms against the limit of 2500 ms. An alternating comparison with the installed 0.33.0 plugin, whose Core files equal main, shows no slowdown: median 2136 ms on main and 2109 ms with the change over 14 starts each. The limit is unchanged.
- Package build, payload budget, `compatibility:record` and `compatibility:check` pass on the final state.
- Not run locally: Linux and Node 24. The checks of pull request 101 cover them and had not finished at the time of this review.

## Decision

- decision: pass
