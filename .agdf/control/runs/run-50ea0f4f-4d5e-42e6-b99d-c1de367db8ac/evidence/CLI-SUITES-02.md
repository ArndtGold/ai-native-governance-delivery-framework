# Evidence: further CLI suites, including the other users of the lock module (supplement to AC-007)

- run_id: run-50ea0f4f-4d5e-42e6-b99d-c1de367db8ac
- measured_at: 2026-12-22, after CD+Tests was recorded
- environment: Windows 11, Node 22.22.3, one suite after another
- working tree: `git diff HEAD` SHA-256 0b155e752b2e388f6f6e96e28b0b019abc977088ef46bfd62e991b84d9520594, the same as for CD+Tests
- reason: the PRD asks that the existing CLI suites stay green; the TP lists the directly affected suites only

All commands have the form `npm --prefix packages/cli run test:NAME`.

| NAME | Exit | Result |
|---|---|---|
| run-close | 0 | pass |
| mcp-lifecycle | 0 | pass |
| plugin-mcp-runtime | 0 | pass |
| canonical-init | 0 | pass |
| control-command | 0 | pass |
| control-command-process | 0 | pass |
| control-inspect | 0 | pass |
| verified-change | 0 | pass |
| local-marketplace | 0 | pass |
| codex-plugin-mcp | 0 | pass |
| claude-plugin-mcp | 0 | pass |
| cockpit-core | 1 | 115 of 116 pass; case 20 stops with `EPERM` because this Windows account cannot create symbolic links |
| plugin-mcp-cockpit-variant | 0 | pass |
| project-read | 0 | pass |
| companion-run-view | 0 | pass |
| runtime-integrity-layout | 0 | pass |

## `cockpit-core` on Linux

- Environment: Ubuntu in WSL 2, Node 22.23.5, temporary copy of the same source, deleted afterwards.
- Case 20, which cannot run on Windows, passes there.
- Case 105 (`control-read-snapshot-test.js`, "deterministic mutations during capture retry once, then fail") fails there. It passes on Windows.
- Comparison: the case was repeated 300 times each on unchanged main 20e29bb4 and on the change. It fails 300 of 300 times on both.
- Cause as far as observed: only the sub-case `restore` is not detected (400 of 400 attempts on unchanged main). It writes a file twice within a very short time and ends with the original bytes. The test source already works around coarse file times on Windows, but not on Linux. The coarse time stamps of this WSL kernel are the likely reason; this was not measured separately.
- Conclusion: the failure exists without this change and is not caused by it.

Not run: the complete `verify:ci` chain and the remaining smoke tests, for example release workflows, skill evaluations and the Copilot and OpenCode installers. Pull-request CI covers them.
