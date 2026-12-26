# Code Review: Startup reporting for the planned 0.34.1 patch

Gate: CR
Owner: Codex
Date: 2026-12-26

## Decision
- decision: pass

Both defects in the [approved scope](UR.md) and one additional failure found during review were corrected and independently replayed. This assessment covers local source and tests. The release version remains pending.

## Evidence

Against a04d4a26cfe848bcb67393f7da56ebdb96f6225d the scoped eight-file binary diff has SHA-256 1788ea666d7113bf9ad13b3bc4740149ebd47a9cac9ca46a6d05289a7fba6102. It includes the shared startup adapter, generator, Codex observer, both regression tests, exact Copilot ceiling, INSTALL.md and the CLI README. Runtime digest ad7e207dcf0806980496cadbee6a35fdb25f4b104bfd6492699bd3f093d03562. The release note, its index link and the regenerated compatibility evidence received separate local review. There is no change to Core, the approval rules, host permissions or release commands.

preventive: criterion=AC-001 scenario=SCN-001 authors=codex-root agent=verify_startup_341 assignment=AGDF341-R2 candidate=1788ea666d7113bf9ad13b3bc4740149ebd47a9cac9ca46a6d05289a7fba6102 checked=1788ea666d7113bf9ad13b3bc4740149ebd47a9cac9ca46a6d05289a7fba6102 result=pass effects=#inventory
preventive: criterion=AC-002 scenario=SCN-002 authors=codex-root agent=verify_startup_341 assignment=AGDF341-R2 candidate=1788ea666d7113bf9ad13b3bc4740149ebd47a9cac9ca46a6d05289a7fba6102 checked=1788ea666d7113bf9ad13b3bc4740149ebd47a9cac9ca46a6d05289a7fba6102 result=pass effects=#permission

### Independent return

Codex task /root/verify_startup_341 used the installed AGDF 0.34.0 verification procedure and quality contract on revision 03ef475d-2dff-45e6-ae6d-abcb26c62d58. The coordinator authored the change and its regression tests. The reviewer worked in a separate context, reported no prior verdict or contribution and supplied predictions before inspecting the candidate. Both checks verified their base, scoped patch and generated runtime before and after. The initial local return is identified by verify-341.On2IiHFn and patch f1beb71df0f18ff9e84d2e3059c3cbeecb7164cce8e8725aa059e094d0af67f7. The final replay AGDF341-R2 used verify-341-second.hPV7g8CQ and the exact candidate above. The sections below preserve the observations from both returns. Temporary transcripts are local only.

### Inventory

The reviewer expected a neutral result only for confirmed absence of active Runs. On baseline, startup reported revise with zero findings. On the first fix, temporarily moving an active fixture's Run directory also produced no_active_runs despite a repair warning. The independent inventory reader reported AGDF_RUN_STORE_MISSING. The new regression reproduced this failure before the second fix.

The final hook uses the existing complete compatibility inspection to distinguish a missing store from an empty selection. On replay, the active fixture went from warn/2 to unknown/0 with a repair notice and back to warn/2 after restoration. A missing store also gave unknown when the empty-inventory policy allowed pass. With an intact empty store both policies produced no_active_runs/0, with direct Doctor still revise or pass and gate blocked. Invalid entry and competing source fixtures produced block/1 and block/3. An unsealed-fixture assumption proved invalid since the existing seal remained. The reviewer used a real source conflict to verify blocking. See start-results.jsonl and block-results.jsonl from the final return. No fixture or consent mutation by the checks.

### Permission

The reviewer expected trusted metadata to retain a separate execution check, with no authority from the Companion. Using the CLI with a simulated native transport, the baseline returned host_unverified for two digests. Both supported formats now yielded hook_trusted_session_unverified. Disabled, modified, untrusted, missing, ambiguous or malformed hooks and a lone Companion established no execution. All cases remained decision_required with mutation none. See trust-results.jsonl from the final return.

The coordinator separately ran the candidate CLI against Codex CLI 0.178.0 hooks/list. The native runtime hook was enabled and trusted with a two-part digest. The installed 0.34.0 receipt correctly required renewal for changed content. With candidate consent isolated under a temporary data root the CLI reported hook_trusted_session_unverified and authorizes false. The initial test harness incorrectly expected success exit 0. The command returns 1 for a pending decision. Retest asserted 1 and checked the structured fields. This is native permission evidence, with no candidate installation or host trust writes.

## Local checks

- The new assertion in each of codex-hook-observation-test.js and repository-control-startup-test.js failed on baseline and passed on the final generated runtime. The missing-store sequence also failed before its specific correction. No previous gate or Doctor assertion was removed without a direct replacement.
- On the PR #105 checkout with 27 historical Runs, the generated hook reported no_active_runs/0 while Doctor reported revise/0. On this worktree with one active Run among 28, both reported pass/0. Full control tree digests, the isolated receipt and native hook observation matched before and after. An earlier concurrent run returned unknown once for active work. A separate repeat and the final timed comparison passed. The existing bounded check has no latency guarantee.
- Source and generated runtime integrity, build contracts, runtime-check consent, Codex plugin consent, instruction footprint, payload budget, compatibility recording and checking passed. All 56 deterministic scenarios matched expectations. The measured Copilot payload grew by 1,336 bytes across the same 469 files, entirely accounted for by the shared summary and shorter generated wrapper. The ceiling has no reserve. The compatibility source fingerprint is f816770f86a0286b0e1e62573ad2940dca015ea01bf7b5cd8a3df7c807a91979.
- Reviewed the generated report, release-note link, test scope and whitespace. The local comparison used Node 22.22.3 on macOS. No full CI, Windows, model-driven candidate startup or registry release qualification was performed.

## Normalized Findings

| finding_id | gap_type | routing_target | gap_status | evidence | required_next_step |
|---|---|---|---|---|---|
| START-01 | implementation_gap | CD+Tests | resolved | critical: authors=codex-root agent=verify_startup_341 assignment=AGDF341-R2 fix=1788ea666d7113bf9ad13b3bc4740149ebd47a9cac9ca46a6d05289a7fba6102 checked=1788ea666d7113bf9ad13b3bc4740149ebd47a9cac9ca46a6d05289a7fba6102 result=pass reproduction=#inventory effects=#inventory | none |
| TRUST-02 | implementation_gap | CD+Tests | resolved | critical: authors=codex-root agent=verify_startup_341 assignment=AGDF341-R2 fix=1788ea666d7113bf9ad13b3bc4740149ebd47a9cac9ca46a6d05289a7fba6102 checked=1788ea666d7113bf9ad13b3bc4740149ebd47a9cac9ca46a6d05289a7fba6102 result=pass reproduction=#permission effects=#permission | none |
| START-03 | implementation_gap | CD+Tests | resolved | critical: authors=codex-root agent=verify_startup_341 assignment=AGDF341-R2 fix=1788ea666d7113bf9ad13b3bc4740149ebd47a9cac9ca46a6d05289a7fba6102 checked=1788ea666d7113bf9ad13b3bc4740149ebd47a9cac9ca46a6d05289a7fba6102 result=pass reproduction=#inventory effects=#inventory | none |

## Risks

The standard version command confirmed all three npm names available at 0.34.1 and refused the transition because the prior agdf-v0.34.0 tag is missing. All package versions remain at 0.34.0. Preserve the guard. The final version will need its own generated evidence and release checks.

## Required Next Step

Record the compact local closeout with the prior release dependency explicitly open.
