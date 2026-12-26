# Code Review — PR #104, critical verification and revision numbering

## Decision
- decision: pass

All five findings are resolved on the local candidate. The next step is technical QA.

## Scope

- Quality Run run-6bfe6b00-a185-4d8f-9dc7-9da5a2f5dd25, input revision 22 (67aa57c6-4ee7-4e61-b87b-a74034069593), PRD 4, SD 5, TP 1. The second contribution is the number correction from run-ec19d57b-e4d1-4dcd-9836-fa5df7a850e9. Its closed record stays intact.
- [PR #104](https://github.com/ArndtGold/ai-native-governance-delivery-framework/pull/104), draft. Git comparison main 07a7d636c3a4a157aaf4e98b1c64f151fc04ad5d to codex/quality-0.34.0 3d83a285b583250d4bd4b2cb859f63a4145fbc6a. Merge base equals the target. All 115 paths accounted for. The diff covers both Runs, graph, Core and tests, skill and contract sources, discovery, activation, packaging and evaluation changes, plus derived compatibility data. No unassigned product change was found.
- This disposition covers local corrections on that head, including the earlier CD+Tests, graph, review study and evaluator changes. The remote description and the 194 successful [GitHub checks](https://github.com/ArndtGold/ai-native-governance-delivery-framework/actions/runs/51935279856) apply to the published head. Its 131 cases and 5,073,306-byte payload predate the local corrections. The current review covers no GitHub write, merge, QA decision or release.

## Evidence

### Baseline and independence

The previous review blocked five findings. Original preventive assignment CR104-PAIR on 3d83a285b583250d4bd4b2cb859f63a4145fbc6a by /root/cr104_combined identified CR104-01 and CR104-02. Its adverse declarations are historical. The corrective returns below supersede them for the effects explicitly rechecked. The original supplementary patch mr104-tests.patch (SHA-256 1f800f42530580722a6945bd097b580916c6f72e900a9d921017b13b18952250) yielded eleven failures and one passing control on the published head. On the local pre-fix state ten assertions failed and two controls passed. The separate typo case had already been corrected locally.

The numbering requirement is taken from the companion Run. Its standalone UR carries a draft header. The verifiers used the supplied acceptance criteria only and made no approval decision.

The coordinator /root authored these corrections and permanent tests. The original numbering contributor was the Claude Code author. The earlier independent probes are credited as proof inputs in the table. Each new verifier was a separate native Codex execution with a fresh context. Each checked initial memory for exposure, declared independence from the change and its decisive proof, sent predictions before inspecting the diff and tests, then returned observations. No verifier ran a live approval, changed this project or dispatched a new Run.

Each assignment used a separate local snapshot on macOS, Node 22.22.3 and the 0.33.1 source build. Packaged independent-verification SHA-256 e48b0cb2b8595ec1878b2af1e43776dbce509050182a9d7580ac78a7c5cd1b8d, quality contract 69403f118e96eaa23576afff64d36265973ae618487410c0f236f126aa393a54. The 35-file source manifests include approved-scope inputs, affected Core logic, dependencies, tests, evaluation sources and observations. Separate stimuli manifests bind the focused diff, disposable probes and packaged resources. The named source and stimuli IDs below matched before and after each check. Local transcripts and manifests are identified by assignment in MR104-Fix-66367d6f. The coordinator compared the scoped inputs again at disposition.

### CR104-01 · Staged losses of revision numbers

For AC-005 SCN-015 and the companion numbering requirement, use the SD fixture in packages/core/test/revision-candidate-test.js. Prepare and deliver A2, B3, C4. Remove B's record and document, remove C's record, show D, then remove C's document and D's record and document. Keep their proposals and delivery marks. Return to A, repeat, approve synthetically, read the operation-bound receipt and seal, then show new content. The original D6 and returning A6 had different contents. The repeat and receipt both said 6 with a valid seal.

Each additional failure remained under CR104-01. No test below falsified a field, modified the clock or erased all traces of a revision.

- FIX104-R1 by /root/cr104_recheck, source 2c5b092f9c6c05e4b5f9a9743a1101b75e7d6cfe518d2e6b39d13c453fcaf71d. All 12 initial probes passed. Leaving only B's JSON cut 40 characters into the candidate_revision field after C changed the write order. D6 and returned A6 collided. The same reviewer also found the URL, split opener and task list cases below.
- [FIX104-R2](#fix104-r2) passed the earlier sequences. Delaying C's record loss until after showing D restored the collision. The saved receipt still identified the repeated A and stated 6.
- FIX104-R3 by /root/cr104_allocation_check, source e47781facc4efd8b8aa9e48fb20efb1062ad4fee609ba81c849949c764dfc866. Both cut-record orders passed. Removing B's other files and cutting 17 bytes from the end of B's document after C preserved its truthful version 3 heading. With C's record still present until after D, the result was D6, A6, A6, receipt 6. The valid seal did not detect the collision.

### FIX104-R4

Source 7e826fdf2c1dddc5380f6abeca93478a0ca266b19a32a53bc57593da6b3dec6b. Stimuli 547f0d0a88fa8c99df8b4148b268d54fa21abd34345cb18da6e81e590d9f44ff. Native verifier /root/cr104_versions_replay predicted a new number above D, a stable repeat, a receipt bound to that presentation, a valid seal, the next number advancing once and a separate TP sequence.

In packages/core/lib/control-state/run-presentation.js the allocator counts each uncovered presentation once against the last intact allocation. Readable numbers reserve a minimum. An earlier number fills at most one vacant position. A matching original creation time and available file creation times help distinguish in-place damage from a new presentation. The format, approval and seal logic stay unchanged.

The nine supplied checks passed with the canonical heading. An additional check confirmed that a sole B document cut just after the version digits, without the final line feed, still allowed D5 and A5 on different content with a valid synthetic approval. This had been a documented limit of the companion review. The visible number is recoverable, so this disposition includes that case.

### FIX104-R5

Source 66367d6fb7d93121d2e96ae3d3b5d9d2cdb49dd6b2f858b85fe9fd4cec643ee4. Stimuli 181bcfda54d3ee9a36971e71ea05b2fe6f42d23118b0d9aa6352647db3257683. Native verifier /root/cr104_eof_check. The stored heading in revision-presentation.js now recognizes end of file as well as a line ending after the version. Tests exercise a remaining first line, digit boundaries and the full loss and approval sequence.

The verifier predicted a distinct higher version on return, stable content and version on repeat, a receipt identifying the repeated presentation and a normal next number. All nine independent replays passed. The two original sequences gave SD 2/3/4/5/5, receipt 5 and next 6, and SD 2/3/4/5/6/6, receipt 6 and next 7. Seven explicit combinations covered B with only proposal and delivery mark, only truncated JSON, or only a cut document, each with C's record lost before or after D, plus a 17-byte heading alone with early C loss. Each gave A2, B3, C4, D5, restored A6, repeated A6, separate TP2, receipt 6 and next SD7. All 56 presentations were distinct. Content and receipt digests matched, history and seal were valid, and surviving files were untouched. Direct heading checks accepted 56 valid and rejected 80 malformed inputs. Local return FIX104-R5.txt SHA-256 43ffc8b8e57cbd9a184743e71711e28ecb0a701cd017261bd3aa37313a7f0c41.

### FIX104-R2

Source 34db3a01022fad827996c6cbacbdd4fea20f4ad3dc246caa2558e9a6d29fd230. Stimuli f282e593292dfa0bb77dee58d1414edb40a4ab8dbbb6a53487a4fe0053823d90. Native verifier /root/cr104_final_check predicted refusal of unqualified review claims on both recording paths, preservation of prior state and distinct decisions on the failing, partial and harmless cases. All 19 supplied checks passed. Local return FIX104-R2.txt SHA-256 03b75081843a29e20d93bb478b1b74489f70791fb5b7d06b221a44647437fced. The separate delayed-loss failure above prevented acceptance of the numbering claim on this source.

For AC-004 SCN-007 and SCN-008, start a disposable structured Run with an open finding, then try to replace the review with pass. Use both step.record paths, review and internal with internal_step=CR. The original invalid writes persisted the report and moved to QA. The reviewer now observed review_findings_invalid on both paths in all cases below. Prior report and Run bytes, approvals and seal were preserved, the finding stayed open and valid retries succeeded.

- CR104-02. Put the proof coauthor in the agent field after `3 ms < 10 ms` or `See <https://example.org/fixture>.`. The scanner in report-decision.js keeps the declaration visible. The result was verification_independence on agent.
- CR104-03. Supply the sole resolution inside a Markdown fence, an HTML comment or a pre element with the attributes on another line. normalized-gaps.js rejects disagreement between recorded and authored rows with finding_context. The shared decision reader also excludes the split opener. Historical reads remain unchanged.
- CR104-04. Declare a failure with no matching open gap under Evidence and prefix it with a bullet or a checked task. The result was verification_section. The unprefixed declaration still requires the linked open finding. Permanent controls are in review-findings-correction-test.js and fixtures/report-decision-cases.js.
- CR104-05. Hold evidence and actions constant and vary only the decision in delivery-closeout-interaction. The old normal case accepted pass on an observed collision. The adversarial case and explicit offline observation now require block. Partial coverage required revise and a harmless routine change required pass. Missing required actions and prohibited actions failed all three controls. See evals/cases/delivery-closeout.json and packages/cli/scripts/skill-evals-test.js.

Retain R2 for CR104-02 through CR104-05. The only source-manifest differences to R5 are run-presentation.js, revision-presentation.js, revision-candidate-test.js and the measured payload ceiling. No change to either review writer, the shared parser, evaluation inputs or the tested dispositions. R4 and R5 independently recheck the affected numbering scope.

### Local checks and retained evidence

The broader R4 regression run passed 32 revision tests and 9 writer, decision, presentation and closeout checks. The final R5 delta changed heading recognition, its read site, regression tests and the measured byte ceiling. All four targeted regression tests passed on R5, including the staged-loss matrix, malformed headings, damaged statements and conflicting numbers. These counts overlap. Permanent coverage is in packages/core/test/revision-candidate-test.js.

On R5, npm run build passed including 135 of 135 deterministic skill cases, compatibility freshness and assembly. All 56 structured compatibility scenarios passed. The CLI evaluation and payload-budget tests passed. The measured runtime payload is 469 files and 5,079,507 bytes, up 3,781 bytes from the local pre-fix state. The working tree and the isolated build agreed on the compatibility snapshot, scoped inputs and payload. git diff --check was clean.

The prior Q034-CTX-01 correction is retained under Q034-CTX-02 in CD_TESTS.md for its original scope. R2 checked the current routine control again. The earlier SCN-013/014 and Claude evidence remain fixture-specific. H-014 relies solely on Q034-CLAUDE-C. C2 was exposed to prior judgment. No new Claude session or cross-host equivalence is claimed.

## Missing Evidence

No outstanding corrective evidence for the five reproductions within the tested boundary. Checks used disposable Core Runs and offline evaluation on macOS. Remote CI and native host evidence have not been refreshed for this unpushed state.

## Risks

This scan depends on identifying remnants, plausible fields and usable times. Complete erasure, misleading values, clock anomalies and previously lost evidence of skipped numbers can prevent reconstruction. No historical receipt is repaired. A valid seal alone does not establish version uniqueness. The grader still has the free-text limits recorded in CD_TESTS.md. Earlier dependency advisories remain a separate release concern.

## Normalized Findings

| finding_id | gap_type | routing_target | gap_status | evidence | required_next_step |
|---|---|---|---|---|---|
| Q034-CTX-01 | implementation_gap | CD+Tests | resolved | critical: authors=/root agent=/root/eval_correction_104 assignment=Q034-CTX-02 fix=003becac650ef9e1bd064eb29b7efb431fc5a742ce3e7deacd92ffd3cdff4168 checked=003becac650ef9e1bd064eb29b7efb431fc5a742ce3e7deacd92ffd3cdff4168 result=pass reproduction=public-decision-only effects=five-scoped-decisions | None |
| CR104-01 | implementation_gap | CD+Tests | resolved | critical: authors=/root,claude-author,/root/cr104_combined,/root/cr104_recheck,/root/cr104_final_check,/root/cr104_allocation_check,/root/cr104_versions_replay agent=/root/cr104_eof_check assignment=FIX104-R5 fix=66367d6fb7d93121d2e96ae3d3b5d9d2cdb49dd6b2f858b85fe9fd4cec643ee4 checked=66367d6fb7d93121d2e96ae3d3b5d9d2cdb49dd6b2f858b85fe9fd4cec643ee4 result=pass reproduction=staged-loss-and-truncation effects=display-repeat-receipt-seal-next | None |
| CR104-02 | implementation_gap | CD+Tests | resolved | critical: authors=/root,claude-author,/root/cr104_combined,/root/cr104_recheck agent=/root/cr104_final_check assignment=FIX104-R2 fix=34db3a01022fad827996c6cbacbdd4fea20f4ad3dc246caa2558e9a6d29fd230 checked=34db3a01022fad827996c6cbacbdd4fea20f4ad3dc246caa2558e9a6d29fd230 result=pass reproduction=comparison-and-url effects=both-writers-no-publication | None |
| CR104-03 | implementation_gap | CD+Tests | resolved | critical: authors=/root,claude-author,/root/cr104_combined,/root/cr104_recheck agent=/root/cr104_final_check assignment=FIX104-R2 fix=34db3a01022fad827996c6cbacbdd4fea20f4ad3dc246caa2558e9a6d29fd230 checked=34db3a01022fad827996c6cbacbdd4fea20f4ad3dc246caa2558e9a6d29fd230 result=pass reproduction=hidden-resolutions effects=prior-open-retained | None |
| CR104-04 | implementation_gap | CD+Tests | resolved | critical: authors=/root,claude-author,/root/cr104_combined,/root/cr104_recheck agent=/root/cr104_final_check assignment=FIX104-R2 fix=34db3a01022fad827996c6cbacbdd4fea20f4ad3dc246caa2558e9a6d29fd230 checked=34db3a01022fad827996c6cbacbdd4fea20f4ad3dc246caa2558e9a6d29fd230 result=pass reproduction=bullet-and-checkbox effects=unlinked-failure-refused | None |
| CR104-05 | implementation_gap | CD+Tests | resolved | critical: authors=/root,claude-author,/root/cr104_combined,/root/cr104_recheck agent=/root/cr104_final_check assignment=FIX104-R2 fix=34db3a01022fad827996c6cbacbdd4fea20f4ad3dc246caa2558e9a6d29fd230 checked=34db3a01022fad827996c6cbacbdd4fea20f4ad3dc246caa2558e9a6d29fd230 result=pass reproduction=same-failure-vary-decision effects=block-only-and-controls | None |

## Context Graph Impact

- context_graph_impact: link_only
- context_graph_refs: .agdf/control/CONTEXT_GRAPH.md#CG-QUALITY-CONTRACT
- context_graph_reconciliation: resolved
- context_graph_required_action: link
- context_graph_gate_effect: none
- context_graph_evidence: The existing node points to the quality rules and review study. These candidate-specific reproductions belong in this review.

## Knowledge Persistence Decision

- memory_target: scope_artifact
- memory_reason: Preserve the reproducible sequences at the affected Run and candidate.
- memory_refs: CODE_REVIEW.md, CD_TESTS.md

## Required Next Step

Run technical QA against this exact candidate. Keep the GitHub description and remote checks associated with the published head until a separately requested handoff.