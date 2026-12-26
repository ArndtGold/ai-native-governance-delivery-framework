# Implementation and tests: MCP security corrections for AGDF 0.34.0

Gate: CD+Tests
Owner: Codex
Date: 2026-12-26

## Scope and identity

Based on [TP](TP.md) and [SD](SD.md). Compared the local release candidate against 3df33bebbd6192872597fda2c75ce9ddd902b4d6 on codex/release-0.34.0. The product manifest includes changed tracked files and new compatibility evidence under docs, evals, packages, plugins and scripts. Its identity is the SHA-256 of shasum -a 256 output over those paths in C sort order. Run records are separate. Tested on macOS x86_64, Node 22.22.3 and npm 12.1.0.

## Dependencies and assembly

Compared clean installations in both package directories with npm ci --ignore-scripts, npm ls --all --json and npm audit --json with and without --omit=dev. Each audit returned an actual vulnerability report. No suppression or force update. Counts below are flagged packages. Several advisories can affect a single package.

| Project and scope | Baseline high / critical | Candidate high / critical | npm audit exit before / after |
|---|---|---|---|
| MCP production | 2 / 0 | 0 / 0 | 1 / 0 |
| MCP full | 3 / 1 | 0 / 0 | 1 / 0 |
| UI production | 2 / 1 | 0 / 0 | 1 / 0 |
| UI full | 5 / 2 | 3 / 1 | 1 / 1 |

SCN-001 and SCN-002. Server and client 2.0.0 moved to 2.6.0 with Core 2.6.0. Zod moved from 4.5.4 in the server and 4.2.0 in the UI to 4.6.7. Both trees resolve cross-spawn 7.1.1 instead of 7.0.6. The four UR advisory IDs no longer appear. The UI development tree still reports Vite critical and jsdom, parse5 and ws high. These four were present before the change. Track them separately from the approved MCP remediation. Browser code uses the client independently of the server test client.

SCN-003. The generated SDK contains server and Core 2.6.0, Zod 4.6.7 and @opentelemetry/api 1.9.1. SDK digest fa8b4c44303211aacd56c4d8c67b830448b8e97efbf9f9631d41a40c996c558c. Rebuilt with npm run mcp:sdk-digest, build:prepare and build. The package guard observed 469 files and 5,080,849 bytes in Copilot. Reviewed the added verification and SDK metadata and used scripts/payload-budget.js to account for 1,085 extra bytes without additional files or spare allowance. Regenerated the changed compatibility snapshot through compatibility:record after source_snapshot_changed. The [compatibility report](../../../../../docs/compatibility/HOST_COMPATIBILITY.md) records 56 evaluated scenarios and no failures. No new native host qualification. Compared the generated SDK manifest, lock, expected-sdk.json and both shipped HTML digests across builds. All five matched. Both runtime integrity stages and the archives stage passed.

## Effective behavior

- SCN-004 and SCN-005. Used npm install --omit=dev --ignore-scripts on all three 0.34.0 archives together in an empty npm project. Also used prepareMcpServerPackage with local server and dispatcher archives and the generated launcher with --surface codex --data in a fresh temporary directory and --prepare. Verified server, Core, API and Zod resolution from their importers. Neither client nor cross-spawn occurred in the production Node tree. The registered path stayed separate from the verified plugin. An incompatible API version was refused at staging.
- SCN-006. Inspected Vite module origins with the MCP builder settings. Both resources render the client, Core and Zod. Neither rendered cross-spawn. Cockpit measured 1,713,755 bytes and decision 1,504,192 bytes. Both fit the unchanged 4 MiB limit. UI typecheck and build succeeded. The local service tests required loopback access. All 8 passed with that access, plus 473 UI tests across 36 files. The existing gating test passed both protocols and drained all 9 modern responses with only the declared request executed. No new provider, exporter or listener. A Node guard observed no attempted connections through the instrumented network and fetch APIs in the exercised offline package sessions. This is a bounded process observation.
- SCN-007. On the same four-directory copy, appending one comment to @opentelemetry/api/build/src/index.js left the baseline reader's digest unchanged. The new reader changed from fa8b4c44 to 4cc991df (prefixes). The original product did not depend on this API. A real prepared image reused cleanly, then refused the altered file with exit 1. Restoring it allowed reuse. The registered server separately reported AGDF_MCP_RUNTIME_PROVENANCE_INVALID on changed bytes. The plugin suite exercised changed and missing files, missing API, redirection, shadow and extra packages, mixed Core and recovery on disposable copies.
- SCN-008. CLI and plugin runtime suites passed after waiting for npm installation to finish. An earlier concurrent run observed missing or changing inputs and was discarded. Checks include an earlier three-package release, a stale same-release SDK pin, an otherwise identical synthetic host tuple with old versus current SDK, override isolation, unchanged reuse and retention. The historical selector covers the eight tagged releases with the 2.0.0 server dependency from 0.20.0 through 0.33.1. The old simulated registration used 0.14.4, which predates the package. The fixture now uses 0.33.1.
- SCN-009 and SCN-010. Ran the packaged CLI and managed server against an isolated synthetic project. Both 2025-11-25 and 2026-07-28 discovered nine tools. A doctor call matched the CLI except for the observation time. Malformed method parameters returned -32602. Bad tool input returned isError and an unresolved target gave a bounded application error. State digests stayed unchanged after rejected input. Follow-up requests worked and EOF exited cleanly. The separate UI capability tests preserved the modern -32021 response and legacy handling.

## Regression and candidate review

The full npm --prefix packages/mcp-server test command exited 0 with all 12 component scripts, including all 22 source revision combinations, legacy and modern transport, provenance refusal, performance and exact archive tests. Both CLI suites test:mcp-lifecycle and test:plugin-mcp-runtime passed. The added focused host qualification assertion passed on a new lifecycle run. Seven normalization and classification tests passed. The architecture diagram and counting rule identify SDK 2.6.0. The label is the only change in the Graphviz rendering with the same renderer. Git diff --check passed.

SCN-011. The separately commissioned reviewer verify105runtime established predictions from approved requirements before examining the change. The independent return covered the four advisories, actual runtime tree, browser code, staging, refusal, retained prior image, recovery and both packaged protocols. No mismatch was reported. See the Code Review for disposition and limitations.

SCN-012. The 26 product and evidence files, generated assets and archives still match the independently inspected candidate after the full suite. Product manifest a3672425cb298f3217b28b181f87b351f40d60804783722a26b86e4117ef110f. Immutable overlay bf25c7ed3724dad4305fa72225f3207fcdef96eee24f393a9dc70c8dcd617d61. Archive SHA-256 values follow.

| 0.34.0 archive | SHA-256 |
|---|---|
| @agdf/cli | cf7ea93d44e576fe250d73b0541190d2d2fb3d2105254fbf47abd9071863d924 |
| @agdf/mcp-server | c8edee0122147bdafaec3860817c65c24029556885596e2bc72eb426e828d9c1 |
| create-agdf | da2135eb2af3d0b5b8e39996c78b9c8b30994161f3826375b0f0124b79c472f1 |

CI planning identified 56 Ubuntu Node 22, 81 Windows Node 22 and 55 Ubuntu Node 24 partitions. These counts describe the plan only. The remote portion is due after the authorized update. No new native session qualification or Windows result is claimed. Release checks remain due under RELEASE.md before any tag.

## Decision
- decision: pass
- evidence: Local implementation and the applicable pre-review observations above. No required local remediation case remains untested.
- missing_evidence: PR head correspondence and CI depend on the later push. No merge or release readiness claim.
- risks: Remaining development-only UI findings and unverified Windows execution.
- required_next_step: Review task coverage, implementation ownership and code quality before the technical QA decision.
