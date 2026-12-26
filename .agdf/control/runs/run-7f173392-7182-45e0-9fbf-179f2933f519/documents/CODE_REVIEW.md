# Code Review: Windows revision CI scheduling

Gate: CR
Owner: Codex
Date: 2026-12-26

## Decision
- decision: pass

The local candidate addresses the two overloaded groupings and the duplicate execution observed during development. The assessment covers the planner and local execution. The original measurements come from GitHub Actions. GitHub Windows completion on this revision remains a separate requirement before merge.

## Evidence

Base `a04d4a26cfe848bcb67393f7da56ebdb96f6225d`. The binary Git diff against this base for `docs/development/verification.md`, `scripts/ci-duration-baseline.json`, `scripts/ci-plan-test.mjs` and `scripts/ci-plan.mjs` has SHA-256 `d51e1ce73509f5630e1992b29bba64a61dfb62d4e3a1d4a529bb79da319cc011`. No untracked product inputs. These are the only affected implementation, test and documentation paths.

The approved [UR](UR.md) section 5 requires an unchanged test inventory, no duplicate execution and the existing deadlines. A scheduling change that hides or repeats a test could give misleading evidence for a merge. No product, migration, permission or approval path changes. The test runner still invokes Node directly with argument arrays and propagates subprocess failures.

preventive: criterion=UR-5 scenario=WIN-COVER-02 authors=codex-root agent=verify_win_revision_ci assignment=WIN-CI-R1 candidate=d51e1ce73509f5630e1992b29bba64a61dfb62d4e3a1d4a529bb79da319cc011 checked=d51e1ce73509f5630e1992b29bba64a61dfb62d4e3a1d4a529bb79da319cc011 result=pass effects=#coverage

### Independent return

Assignment WIN-CI-R1, Codex agent `/root/verify_win_revision_ci`, AGDF 0.34.0 `independent-verification` with the matching quality contract. Codex root authored the change and its tests. The reviewer received a fresh context and reported no exposure to prior verdicts or the proposed correction before predicting the outcome. The requirement was supplied for Run revision `bad0aba4-1edc-47df-9132-859985f8b48e`. Independent claims are limited to the exact candidate and local observations below.

### Scheduling

WIN-REV-01. The reviewer predicted that initial jobs 3 and 4 would exceed the 360-second planning limit using measured Windows costs plus 50% headroom. The original estimates were 356 and 348 seconds. The candidate file alone costs 377 seconds after rounding up. Two measured commands in part 4 cost 409 seconds when padded separately. The original plan failed the new partition regression test.

Completed timings are traceable to GitHub jobs [160715890502](https://github.com/ArndtGold/ai-native-governance-delivery-framework/actions/runs/51976062366/job/160715890502), [160719833051](https://github.com/ArndtGold/ai-native-governance-delivery-framework/actions/runs/51981787381/job/160719833051), [160756547118](https://github.com/ArndtGold/ai-native-governance-delivery-framework/actions/runs/51981787381/job/160756547118) and [160744790129](https://github.com/ArndtGold/ai-native-governance-delivery-framework/actions/runs/51989638668/job/160744790129). A timeout after 79 seconds of remaining time is incomplete. The planner reserves 90 seconds for that command, based on a completed 78-second run and the existing default allowance. The case split uses the shared setup allowance of 60 seconds per Windows part.

The seven new estimates in seconds are 352, 347, 341, 355, 239, 341 and 171. The independent replay using measured case times and setup allowances also fits the budget. The maximum is 355. The planner and workflow still enforce 480 seconds of execution and 600 seconds per job. The underlying workload and ten-cycle endurance job remain complete.

### Coverage

WIN-COVER-02. The first implementation used positive and negative lookaheads with two Node name filters. On Node 22 the negative filter admitted the enclosing test context. The first split produced 10 + 33 executions for 33 names. A first nested probe inherited the parent test context and returned no TAP text. The regression test now launches a standalone runner and observes executed callbacks directly. It reproduced the duplicate runs before the correction.

The correction pairs Node's include and exclude options on the same predicate. The original npm command stays intact. The actual unfiltered file passed 33 cases. Local execution of the two planned selectors passed 10 and 23 with zero skipped, missing or repeated names. The combined sorted names equal the reference including multiplicity. For the independent counterexample the reviewer predicted disjoint coverage, including future names, and a nonzero exit on a failed case in either group. The earlier predicates executed 5 + 10 callbacks across ten examples. The candidate executed 5 + 5. Both injected failures were visible to the shared runner.

The separate agent checked the base and candidate digest before and after the assignment. Its run with the actual 33 names and disposable callback bodies reproduced 10 + 33, then 10 + 23. A short artificial timeout was propagated as ETIMEDOUT with exit status 1 instead of the expected null status. Six focused tests passed. The first isolated copy lacked plugin templates. After including them, the extra unfiltered run reached the reviewer's own 240-second limit without a verdict. The reviewer did not independently fetch GitHub logs. The full case-body evidence comes from the author on macOS, where the reference completed in 259 seconds and the two separate invocations in 148 and 143 seconds. These timings do not predict hosted performance.

## Local checks

- macOS, Node 22.22.3. Built the checkout with `npm run build`. Installed the locked MCP dependencies using a separate cache after an incomplete offline archive.
- `npm run test:verification` passed 31/31. The targeted partition tests failed on the original overload and on the first attempt at filtering, then passed on the candidate.
- Generated all four matrix configurations for cli and mcp, all and linux. CLI has 195 partitions versus 192. All 188 outside the four original numbered Windows revision jobs kept their execution arguments, prerequisites and scheduling. All 102 MCP jobs were unchanged. The Linux-only configurations retain 56 CLI and 32 MCP jobs.
- `git diff --check` passed. No source, npm script, GitHub workflow, time limit or version change outside the listed paths.

## Normalized Findings

| finding_id | gap_type | routing_target | gap_status | evidence | required_next_step |
|---|---|---|---|---|---|
| WIN-REV-01 | implementation_gap | CD+Tests | resolved | critical: authors=codex-root agent=verify_win_revision_ci assignment=WIN-CI-R1 fix=d51e1ce73509f5630e1992b29bba64a61dfb62d4e3a1d4a529bb79da319cc011 checked=d51e1ce73509f5630e1992b29bba64a61dfb62d4e3a1d4a529bb79da319cc011 result=pass reproduction=#scheduling effects=#scheduling | none |
| WIN-COVER-02 | implementation_gap | CD+Tests | resolved | critical: authors=codex-root agent=verify_win_revision_ci assignment=WIN-CI-R1 fix=d51e1ce73509f5630e1992b29bba64a61dfb62d4e3a1d4a529bb79da319cc011 checked=d51e1ce73509f5630e1992b29bba64a61dfb62d4e3a1d4a529bb79da319cc011 result=pass reproduction=#coverage effects=#coverage | none |

## Risks

Names and runner variability may affect the balance. Recheck the observed durations when cases change. The earlier checkout interruptions are independent of test scheduling. An actual Windows CI run remains pending.

## Required Next Step

Record the compact local result and carry the Windows verification requirement into the PR.
