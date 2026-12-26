# Code Review — AGDF 0.34.0 release preparation

## Decision
- decision: pass

The local candidate meets the approved preparation scope. Publication remains on hold. The Windows check on the merged baseline timed out and the MCP dependency assessment needs a maintainer decision.

## Scope

Reviewed against [UR](UR.md) and [Brownfield Review](BROWNFIELD_REVIEW.md) on 2026-12-26. Base commit 8a1a3acd7e47c16bf233a68dfb430b16fb8c3460 contains [PR #104](https://github.com/ArndtGold/ai-native-governance-delivery-framework/pull/104) on top of agdf-v0.33.1 at 07a7d636c3a4a157aaf4e98b1c64f151fc04ad5d. The candidate consists of 28 modified files, a new release note and a new compatibility observation, excluding the Run itself.

The 19 version-only diffs include every changed package manifest and lockfile. Compared with HEAD, each of these files equals its original bytes with 0.33.1 replaced by 0.34.0. No external package version, test assertion, execution path, approval policy or CI configuration changed. The site edit updates an existing label. The catalogue adds one supported record under the existing five-profile-v1 contract. Its generated copy matches the source. These are routine release operations. The exact byte delta, archive inspections, generated evidence and link checks below cover their effect.

## Evidence

Local checks used macOS x64, Node 22.22.3 and npm 12.1.0. Start with the pinned root install. Run the forward bump only on the unmodified baseline. Install the MCP dependencies after the first assembly and install Pages dependencies before building the site.

| What was checked | Result |
|---|---|
| Version and profile history | `npm run set-version -- 0.34.0` verified the prior tag and registry availability. `npm run build:prepare` passed after reconciling the exact payload delta. The release checks covered 20 transactional targets, 49 version surfaces, 17 release records and 67 files in the portable candidate. |
| Copilot payload | The first attempt exceeded the 5,079,507-byte cap by 257 bytes. The single new catalogue record accounts for all 257 bytes. The measured limit is 5,079,764 bytes across the same 469 files. Both `node packages/cli/scripts/payload-budget-test.js` and `node scripts/payload-budget.js` passed. No margin was added. |
| Activation and host evidence | Recomputed the activation fingerprint from its declared sources. `npm --prefix packages/cli run test:request-activation` passed 39 cases, callbacks and host observation checks. After the expected stale snapshot rejection, `npm run compatibility:record` then `npm run compatibility:check` passed 56 scenarios with zero unexpected failures. The generated snapshot uses 0.34.0 and source fingerprint 21b8400ef86638646bc4a44a093e9497dd523eaf5f2965818dd1db0c980d6229. |
| Packages | `npm run build` passed, including 135 deterministic cases across 15 skills. Source runtime integrity, `node scripts/verify-ci.mjs --stage built-runtime` and the same command with `--stage archives` passed. Checked actual archive consumers, Core bytes, exports, offline bootstrap and both MCP protocols. The wrapper smoke test and CLI package inventory passed with 1,601 files in create-agdf. |
| MCP | In packages/mcp-server, `npm run test:sdk-digest`, `npm run test:contract` and `npm run test:package` passed, including the exact packed CLI/MCP stdio pair. |
| Critical review behavior already merged | `node --test packages/core/test/review-findings-correction-test.js` passed in 149.2 s. Four targeted revision tests passed in two runs. The prior [QA report](../../run-6bfe6b00-a185-4d8f-9dc7-9da5a2f5dd25/documents/QA_REPORT.md) supports the specific 2–5, 6, repeated 6, receipt 6 and next 7 example. |
| Communications | `npm --prefix pages run build` built four pages. The rendered version is 0.34.0. Checked eight local destinations, including the repository target of the future main link. The release note ties delegation to host support, separates runtime behavior from instructions, confines Claude evidence to the historical fixture, and makes no detection-rate claim. `git diff --check` passed. |

To repeat the targeted revision checks, run the following from the repository root.

```sh
node --test --test-name-pattern='a remaining revision heading|returning to older content' packages/core/test/revision-candidate-test.js
node --test --test-name-pattern='later loss of a surviving heading|several lost versions are all skipped' packages/core/test/revision-candidate-test.js
```

The local build produced these SHA-256 digests under `dist/tarballs/`.

| Archive | Digest |
|---|---|
| create-agdf-0.34.0.tgz | c9cd301b50270466aa434472762370930fce195d08a09da085910aae5a5ebcb8 |
| agdf-mcp-server-0.34.0.tgz | baf38a7c579b0ff8487d17e840cdb2b4058684f62c68d603f2063e412e11a80e |
| agdf-cli-0.34.0.tgz | cf7ea93d44e576fe250d73b0541190d2d2fb3d2105254fbf47abd9071863d924 |

## Findings

No unresolved defect in the preparation diff. The two stale baselines were reconciled using measured content and the existing generators. The external release concerns below remain open.

## Missing Evidence

The 194 successful PR checks cover the reviewed PR head. On the merged commit, [host compatibility](https://github.com/ArndtGold/ai-native-governance-delivery-framework/actions/runs/51959625262) passed. [Windows Node 22, Runs 9/10](https://github.com/ArndtGold/ai-native-governance-delivery-framework/actions/runs/51959625265/job/160649815705) exhausted the shared 480 s execution budget. The plan maps `cli-84bd4f28b1c1-7` to review-findings-correction-test.js. It started at 14:27:57 UTC and stopped with ETIMEDOUT at 14:29:38. No assertion failure was reported. The remaining six commands did not run there. Local success cannot establish Windows success.

The versioned candidate has no remote CI result. Before tagging, run both outstanding full commands from RELEASE.md, `npm --prefix packages/cli run smoke-test` and `npm --prefix packages/mcp-server test`, and validate the final versioned revision including Windows. No fresh native host qualification, publication or deployment was attempted.

## Risks

Repeated `npm audit --prefix packages/mcp-server --package-lock-only --ignore-scripts --json` with and without `--omit=dev`. Both returned exit 1. Counts refer to flagged packages. No dependency was upgraded or risk accepted.

- Runtime has two high findings. The plugin SDK digest includes @modelcontextprotocol/server 2.0.0 and transitive zod 4.5.4. The local entry uses StdioServerTransport in packages/mcp-server/src/server.js. Two advisories explicitly exclude stdio-only servers. [HTTP validation](https://github.com/advisories/GHSA-46jr-4wx8-v453) and [HTTP request limits](https://github.com/advisories/GHSA-f897-62hf-6gxq). The other SDK reports concern shared HTTP sessions and bearer authentication. Neither path was identified in the shipped local entry. The separate [Zod advisory](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5) covers the pinned version. Applicability to all validation paths remains unresolved.
- Full audit adds the development client 2.0.0 at high severity and cross-spawn 7.0.6 at critical severity. Both are absent from the plugin runtime digest. Review [client behavior](https://github.com/advisories/GHSA-6prh-2h8m-c8cw) and [Windows process invocation](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) for development and CI. The digest describes the plugin bundle. Registry consumers can resolve transitive dependencies separately.
- At 14:31 UTC npm still reported 0.33.1 as latest and no 0.34.0 for all three names. Remote main matched the base and agdf-v0.34.0 was absent. These observations expire. Recheck before any publication.

## Required Next Step

Record OR-lite for local preparation, carrying forward the Windows and dependency decisions. No Git operation, publication, dependency update or benchmark activity follows from this review.
