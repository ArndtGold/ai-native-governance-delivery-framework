# OR: AGDF 0.34.0 release preparation

Gate: OR
Type: Orchestration Report
Report mode: OR-lite
Status: done
Run: run-20f70327-f783-4c9e-bc69-2059ff18c07d

## Result

The approved [UR](UR.md) is complete for local preparation. The [Brownfield Review](BROWNFIELD_REVIEW.md) selected Quick Task. [Code Review](CODE_REVIEW.md) passed for that scope. No further gate approval is pending for preparation. Publication remains on hold.

The local branch `codex/release-0.34.0` contains the candidate changes based on the merge of [PR #104](https://github.com/ArndtGold/ai-native-governance-delivery-framework/pull/104) at 8a1a3acd7e47c16bf233a68dfb430b16fb8c3460. The [release notes](../../../../../docs/releases/0.34.0.md) explain the separate review assignment for critical changes, the stopping rule for routine work and the limits of recovery after partial loss. No host qualification or improvement in detection rate is claimed.

No dependency upgrade, commit, push, tag, publication or deployment was performed in this Run. The 0.35 benchmark remains a separate planned requirement.

## Evidence

- The [local validation record](CODE_REVIEW.md#evidence) includes commands, archive hashes and test scope. All 49 version surfaces and 17 profile snapshots passed. The Copilot profile grew solely by the 257-byte history entry. All 39 activation cases, 135 deterministic skill cases and 56 compatibility scenarios passed.
- All three npm archives passed consumer checks. Source and built runtime integrity, the CLI wrapper smoke test, MCP contract and packaging checks, four targeted revision tests, the review-correction suite and the Pages build passed locally.
- At 14:39 UTC on 2026-12-26 all three npm packages still pointed to 0.33.1. No 0.34.0 package or remote release tag was found. The 194 successful PR checks predate the version bump.
- The [Guardrails run on main](https://github.com/ArndtGold/ai-native-governance-delivery-framework/actions/runs/51959625265) finished with 192 of 193 jobs successful and one timeout. The separate [compatibility workflow](https://github.com/ArndtGold/ai-native-governance-delivery-framework/actions/runs/51959625262) passed. Both workflows tested the merged baseline.

## Risk

- The [merged revision's Windows job](https://github.com/ArndtGold/ai-native-governance-delivery-framework/actions/runs/51959625265/job/160649815705) timed out after eight minutes during the review-correction test. Only about 101 seconds remained for that test. Its local pass in 149 seconds leaves the Windows result open.
- The [MCP assessment](CODE_REVIEW.md#risks) found two high runtime dependencies, @modelcontextprotocol/server and zod. The development tree adds a high client finding and a critical cross-spawn finding. The local stdio entry limits the relevance of the reported HTTP paths. The locked Zod version remains affected. No security exception was granted.
- The final versioned revision still needs successful CI and the outstanding full CLI and MCP checks in [RELEASE.md](../../../../../RELEASE.md). Registry and tag availability must be checked again before publication.

## Next Step

Ask the maintainer to commission a separate release-readiness follow-up covering MCP dependency remediation and the Windows time budget. Keep publication on hold until the resulting candidate has been validated and explicitly authorized.
