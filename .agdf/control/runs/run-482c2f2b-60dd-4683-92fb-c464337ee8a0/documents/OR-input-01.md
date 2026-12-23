# OR: Fix Windows document links in review cards and show a waiting revision in the Claude companion

Gate: OR
Type: Orchestration Report
Report mode: OR-lite
Status: done

- run_id: run-482c2f2b-60dd-4683-92fb-c464337ee8a0

## Result

- Both document links in `packages/core/lib/control-state/run-presentation-render.js` use `markdownFilePath`. On Windows the link target now holds forward slashes, so Markdown keeps the separator before `.agdf`.
- The Claude companion shows a revised version that waits for its decision as the turn of the person, in the pane, the terminal text and the status line. It names the document, its version and the exact approval reply. Every newer event of the Run and every newer revision return to the ordinary view.
- Approval rules, approval texts, event and record formats, localized catalogs and the Codex card are unchanged.

## Evidence

- Code Review recorded with decision pass and no open finding.
- The new regression cases fail on the unchanged code and pass with the change, for both links and for the companion.
- Core and CLI: 131 of 134 test files pass on Windows with Node 22. `project-initialization-test.js`, `history-read-bounds-test.js` and `cockpit-draft-check-test.js` stop with `EPERM` because this Windows account may not create symbolic links.
- Control UI: 472 of 472 tests and the type check pass. In an earlier run beside other suites one test of `companion-reading.test.tsx` missed its one second wait; it passed three times alone and in the repeated full run.
- MCP server: 11 of 12 test routes pass. `test:performance` fails on this machine: cold start p95 3021 ms and 3295 ms against the limit of 2500 ms. An alternating comparison with the installed 0.33.0 plugin, whose Core files equal main, shows no slowdown: median 2136 ms on main and 2109 ms with the change over 14 starts each. The limit is unchanged.
- Package build, payload budget, `compatibility:record` and `compatibility:check` pass on the final state.

## Risk

- After a refused reply the companion shows the ordinary step although the revised version still waits. This follows the approved UR and matches the Codex card.
- If a person drops the revised version without a recorded decision, the companion keeps asking until the next recorded event of the Run.
- The companion was checked with the adapter and view tests, not in a running Claude session. Whether every host opens a local file link is not proven.

## Next Step

- The checks of pull request 101 decide about Linux, Node 24 and the performance limit on the reference runners.
- The maintainer reviews the pull request against main. No merge, version change or release is part of this Run.
