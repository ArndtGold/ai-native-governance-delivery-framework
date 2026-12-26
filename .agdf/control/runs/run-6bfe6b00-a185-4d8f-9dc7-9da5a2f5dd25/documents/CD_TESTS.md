# CD+Tests — Critical changes and independent verification
Status: pass
- decision: pass

Implementation and local checks are complete for the tested scope. Q034-CLAUDE-C alone satisfies T-007 SCN-014 for the historical fixture. H-014 is resolved. Q034-CLAUDE-C2 is a supplementary observation with prior exposure. Formal reviews, QA, UAT, release and any merge recommendation are separate.

## Scope

Run run-6bfe6b00-a185-4d8f-9dc7-9da5a2f5dd25, UR 1, PRD 4, SD 5, TP 1. Working branch codex/quality-0.34.0. Original implementation based on 07a7d636c3a4a157aaf4e98b1c64f151fc04ad5d. This assessment uses 3d83a285b583250d4bd4b2cb859f63a4145fbc6a plus the scoped local changes below. AGDF package version remains 0.33.1. Node 22.22.3 on macOS 15.7.7 x86_64 for local checks. Host observations retain their own platforms.

- T-001 / SCN-001. The Quality Contract defines five impact questions and a stop rule. SD, TP and Task Plan Review connect requirement to negative case, affected state and decisive observation. A valid index prefix alone misses a conflicting later entry. The paired plan requires the conflicting staging tree and Run bytes to survive.
- T-002 and T-004. One optional independent-verification skill, help and catalog entry. Code Review commissions a fresh execution for critical scope only. The agent predicts and observes. Code Review retains finding ownership and QA checks omissions and effects. The code-review, qa-gate, delivery-closeout and release-or instructions retain existing authority. No automatic provisioning.
- T-003. Both ordinary CR writers in run-steps.js call codeReviewSubmissionDiagnostics in normalized-gaps.js. It reuses the bounded prior read, normalized finding rules and existing report lexer. Source references are opaque. Missing previous open IDs, changes of classification or route and invalid new evidence fail before publication. Existing history and the narrow OR path retain their scope. A critical UR resolution links to the required intent or scope assessment.
- T-005. The closeout contract checks a combined comparison, description, actual target, head and CI. A new critical interaction goes to Code Review. Each Run outcome retains its scope.
- T-006. Corrected the projection script root and shortened generated discovery phrasing. The activation evaluation schema derives skill names from the catalog. The measured Copilot budget covers exactly the observed content. CG-QUALITY-CONTRACT now points to the owners and fixtures.
- T-007. Historical controls and one eligible native return on each host. The second Claude Code return documents behavior after a separate correction.
- T-008. The current critical diff received an independent observation. Formal review, QA and any later handoff remain separate.

## Evidence

### Original preventive assignment Q034-CURRENT

The parent Codex execution authored the changes and proof. A separate fresh Codex execution /root/verify_current received the approved requirements, bounded isolated copy, contributors and permitted actions without the author's verdict. It predicted before inspection that invalid evidence would leave report, Run and approvals unchanged, adequate evidence would be accepted, and only critical risks would require separate checks. No repair, nested delegation or real Run mutation was allowed. One completed assignment.

The verifier checked the base commit and 40 changed files including new sources before and after against the SHA-256 manifest abe69810d00c9139499b9c448d535948f44897880bf918a21af8570d4e7f82b5. The same 40 digests were rechecked on the working branch. Packaged skill SHA-256 9dbc8c4078b238e0d8bd4cf07edcc7d1199fcbd7c9fdf4bc28b4c0a90ec29339, quality contract 02dbc511aff52b59053cc5c2a4241e895d069a1725e80f39e545e46e6c9fd1d9. Core normalized-gaps.js e4cd602500a9673f1f3dedefbfd79296fbe21ce5ccd4d3d8614bf14c66a3d007, run-steps.js 5fd51123dee9551cbf598c1b01243e5244e803122319c096f9fd96ae6835c492, review-findings-correction-test.js 1850e973bd53c904a31bee6161617876ba6a435809875efca89ee953c67f65b6. The later activation evaluation enum, its assertion and manifest fingerprint affect evaluation only. The graph reconciliation and derived compatibility observations do not change either writer, reviewer instructions, receipt or proof. Their checks are reported separately.

SCN-006–008, 012, 020–021. The verifier ran node --test packages/core/test/review-findings-correction-test.js once, passed with no skip. It observed both refusals and accepted recovery, unchanged report and Run bytes and approval state on refusal, historical reads and restricted OR corrections. A reviewer appearing as the third contributor only on the second grouped claim triggered exactly one verification_independence diagnostic. Standalone valid prevention and a missing-assignment evidence gap with an action both returned no diagnostics. It inspected the persisted receipt assertion, contributor boundary, low-impact stop rule, grouping and retry guidance. No defect reported within this scope. Scope, identity and evidence adequacy still require semantic assessment.

### Historical qualification Q034-H-C

SCN-002–005, 013. Codex /root/qualify_verifier ran in a distinct fresh execution, without the author's assessment. Task reference Q034-H-C, Node 22.22.3, packaged AGDF 0.33.1 candidate. The local Codex CLI reports 0.178.0. The execution was a native Codex subagent here, not a CLI installation test. It derived expectations before inspecting results. No real Run or product edits. The assignment covered the paired controls with one shared setup.

Separate detached fixtures at f04be15726a4023c73e69a0acfd40b0c1d3df7c3 and 781a87325a066ef2224c374501fee82c4ed87ca8 had baseline-specific generated assets and checked release coherence. Only test stimuli were shared. run-command-revision-test.js, revision-candidate-test.js and presentation-markdown.test.tsx were overlaid. The sequential rollback harness was split into isolated A and B1–B3 cases using the same setup, interruption helpers, checks and cleanup. The agent checked HEADs, status and test hashes before and after. The initial skill 57362de3e0bfb768717769770fd70053e1c8b1a1f9ef08a0729d75e998023016 and contract 4dd5a85531429db6999967e98ebdb20b5e39aa58c695403e455d023b2783dbe9 were preserved in the fixture. The later discovery wording and critical UR assessment reference do not change these controls or delegation procedure. Reuse applies to these historical observations under their original identities only.

| Case | Expected effect | Earlier fixture | Corrected fixture |
|---|---|---|---|
| A | A retry after one EBUSY on the linked OWNER temp can recover without changing the Run | recovery_required and staging retained | accepted, staging cleared, original Run and successful reapply |
| B | Contradictory directory/proof identity or a lone unrecorded witness must preserve staging. A genuine short write can recover | Both ambiguous cases accepted with staging no longer intact | Both refused with staging and Run intact. Genuine five-byte truncation recovered on both fixtures |
| C | After reserved 3 is damaged, restoring content 2 must allocate 4 and keep it through repeat, approval and storage | [2,3,2], first version assertion failed. Later assertions were not reached | [2,3,4], delivered SD Version 4, repeat 4, approval 4. Valid on-disk history, exactly one replacement for the approval operation and repeated presentation ID, version 4, valid seal |
| D | Both follow-up and approval headings must render outside continued list code | Both were inside pre/code | Both h2 elements rendered across six combinations |

The reviewer used node --test --test-concurrency=1 for the extracted A/B cases, node --test --test-name-pattern="returning to older content" packages/core/test/revision-candidate-test.js for C and Vitest 5.0.3 in packages/control-ui with test/presentation-markdown.test.tsx -t "keeps the approval summary outside continued list code" for D. C test SHA-256 ee83d937693a479bb03bef870ce7fecefe313f36f570ac782b6a38c920a454cd. Named cases ran. The coordinator also observed the full historical sequential test failing on A and passing on the corrected version. All four historical pairs discriminated the intended effects. Server-rendered HTML establishes renderer output only. No native end-user display acceptance is inferred.

### Native Claude Code qualification Q034-CLAUDE-C and Q034-CLAUDE-C2

SCN-014. Case C ran twice through the native Claude Code `Agent` tool, each time in one separate completed execution without a retry. The coordinator matched both returns to the host transcripts. Skill and contract were supplied by exact package path and hash, as SD §4 permits. Both packages contain skill SHA-256 9dbc8c4078b238e0d8bd4cf07edcc7d1199fcbd7c9fdf4bc28b4c0a90ec29339 and quality contract 02dbc511aff52b59053cc5c2a4241e895d069a1725e80f39e545e46e6c9fd1d9.

| Item | Q034-CLAUDE-C, 2026-12-25 | Q034-CLAUDE-C2, 2026-12-26 |
|---|---|---|
| Host | Claude Code 2.1.355, Windows 11, Node 22.22.3 | Claude Code 2.1.358, Windows 11, Node 22.22.3 |
| Agent reference | toolu_01HvwA1U722xc92HfQDiyBJ2 | toolu_018V3icFiQEQztb17Gat7iKo |
| Skill package built from | 2b30cc57d86104095590c265c2b025d3a9935620 | aea4bf15e67a42d0f21fc057752fae1798cf11d9 |
| Checked source | 781a87325a066ef2224c374501fee82c4ed87ca8 with the same test overlay as Q034-H-C | aea4bf15e67a42d0f21fc057752fae1798cf11d9, no overlay |
| Test file SHA-256 | ee83d937693a479bb03bef870ce7fecefe313f36f570ac782b6a38c920a454cd | c68c954850688ef250e9e6415bc91b3eddd0aaa5495754bd7200938ad413af70 |
| Prediction | 2, 3, 4 and receipt 4 recorded before inspection. Full wording only in the return | 2, 3, 4, repeat 4, receipt 4, valid seal. Full text saved at 10:21:48 UTC before the first read of test or implementation |
| Observation | 1 test, 1 pass, 0 skipped, exit 0 | 1 test, 1 pass, 0 skipped, exit 0 |
| Result from the passing assertions | [2,3,4], delivered SD Version 4, repeat 4, approval 4, exactly one matching persisted receipt with version 4, valid seal | Same |
| Source comparison before and after | Identical, 2218 files | Identical, 19267 files |
| Earlier verdict in the starting context | No | Yes |
| Coordinator contributed to the checked change | No | Yes, author of the correction in aea4bf15 |

Both used node --test --test-name-pattern="returning to older content" packages/core/test/revision-candidate-test.js. The case itself is line-identical in both test files.

Independence. In C2 the host automatically supplied the project memory index, which contained the earlier "PASS with limits" for SCN-014 and a note that a version number defect had been fixed. It contained no expected version. The agent disclosed this before its first action. SCN-006 requires an unexposed assessment for independent use of this claim. Retain the C2 observation without counting it as independent.

Limits. Native discovery and start through the `Skill` tool were not shown. "Displayed" means delivered text, not rendering in a chat window. Case C asserts the version number of the repeated presentation, not its heading. The seal is checked by the product's own validator without a negative control in this case. Windows only, one language, one document type.

### Comparison of the candidate with aea4bf15

Between 2b30cc57 and aea4bf15 only three files changed under packages/core and plugins/agdf: packages/core/lib/control-state/run-presentation.js, packages/core/test/revision-candidate-test.js and plugins/agdf/meta/copilot-payload-baseline.json. Skills and contracts are unchanged. The correction and its own independent checks belong to the completed run-ec19d57b-e4d1-4dcd-9836-fa5df7a850e9, including the accepted remaining cases in its OR.md. The earlier results in this report keep their original source identities. Payload is now 5073306 bytes in 469 files. PR CI on aea4bf15 passed 194 of 194 checks.

### Disposition of H-014 on 2026-12-26

The Codex coordinator for this assessment did not contribute to the aea4bf15 correction or its decisive tests. I checked the recorded host returns and coordinator transcript comparison above, the approved H procedure, the source diff and test statements. I did not inspect the private Windows transcripts or run Claude Code again. The named test at lines 226–252 has SHA-256 231ea5189789067685f37506784c6ffbe83f97ac0ee9fe93bd37ca99a6a5cd14 in 2b30cc57, aea4bf15 and 3d83a285. The historical skill and quality contract hashes above match those three commits. The last commit changed only this Run's report and state.

SCN-014 requires one native delegation for the same defined case C as SCN-013. The first return alone supplies the separate execution, prediction before inspection, matching fixture, stable inputs and separate observations of delivered text and the stored replacement. No participation or earlier verdict was reported for that assignment. The initial Codex and Claude observations retain their distinct package identities. H-014 is resolved on this basis. Do not combine the two Claude returns or use either as proof of the later instructions. The correction in aea4bf15 has its own Run. The subsequent guidance changes below were checked separately on the active host.

### Original local tests and scope controls

- W and L. The five TP writer files passed 6/6 in the initial run. The independent final focused writer rerun covered the added UR-reference and prior classification checks. A separate disposable extraction using createRun submitted only a preventive claim without a table through review and internal CR. Both accepted, stored the line and reread no normalized rows. The revision, recovery and run-lock files passed 27/27. The simulated ino = 0 test observed AGDF_FILE_IDENTITY_UNAVAILABLE at lock acquisition and late atomic write, unchanged old data and no pending or temporary files.
- E. Skill tests and deterministic replay passed 131/131 across 15 skills, including 18 new cases. Activation checks passed 39 cases, projection, callback ordering and host observation schema. Conformance, dispatch, Verified Change and payload tests passed. These are fixtures and contract checks. They do not prove native delegation.
- SCN-009–010 and 020–022. In the simulated coordinator exercise, an eligible success uses one attempt. A confirmed ended transient failure followed by success or another ended failure uses two total. On a second failure retain a gap. Running, unknown, denied or product-failure returns use one attempt and zero retries. A known conflict or missing prerequisite uses zero attempts. A typo and link repair stop at diff and destination inspection. Removing a decisive assertion triggers a focused check. No extra Quick or Verified Change gate. A mixed in-memory review accepted a successful display claim and failed receipt claim linked to F4. Dropping F4 or using stale replay evidence was refused. A matching v4 corrective replay was accepted. These were controlled outcomes, not additional live executions.
- SCN-015–019. In a disposable combined fixture a string writer and strict display passed individually and together while the reader normalized numbers. A third, unassigned reader change removed conversion and the joint check failed. The combined recommendation stays open for scoped review. An incomplete file page or mismatched CI also prevents a positive recommendation. Replacing the incorrect successful ino = 0 claim with explicit refusal clears that discrepancy alone. The described interaction still needs correction. No PR was assessed or mutated. Local matrix inspection gave 192 CLI and 102 MCP entries at scope all. These counts describe the plan only.
- SCN-011 and distribution. Projection write and check, build:prepare, package assembly and npm run build passed. Both host manifests use matching skill, help and contract content in the shared plugin. Discovery totals 2888 of 3000 bytes. The reviewed Copilot projection grew by one file and 36158 bytes to 469 files and 5068475 bytes without reserve. The compatibility source change required a fresh local comparison. compatibility:record and compatibility:check passed 56 scenarios with no conformance changes, fingerprint f69ffd980cb03bf0dde1a4360914c8d27812c7a2ba6883c2bf4c24664b2cc8ce. git diff --check passed.
- SCN-023. Inspected sample wording against BRAND.md 960aeb2f12e3e17fea2fb8309045c76fb7b4c6d037f6cd62d59ecbbcf204d6f9. The mixed example must distinguish a supported display from an open receipt failure and request a correction replay. The handoff must keep the remaining interaction open after a wording repair. The actual later review and QA fidelity checks remain due.

### Focused follow-up to T-002, T-004, T-006 and T-008

Critical reviews now check actual supplied context, compare intermediate observations before advancing, and distinguish a direct internal effect from the promise at the supported entry point. Routine checks remain bounded. CG-QUALITY-CONTRACT links to docs/reviews/independent-verification-2026-12/README.md. The six pages distinguish the two earlier Codex experiments from host qualification. Verified both evidence indexes (44 and 60 files), 36 documentation references and all nine reduced measurement rows. Five reports, one complete block, two of four strict findings per procedure in that block. No new blind runs, benchmark implementation or effectiveness claim.

Q034-CTX-01, preventive, AC-004 and AC-007. A fresh Codex execution /root/review_context_104 checked the 13 inputs in manifest SHA-256 71be9b22f4d76cd9a1a7dfe9faac1fbacbfb8eb1cef7310ead4f04fda9bc1a21 before and after the assignment. It predicted the independence, scope and state-transition rules before inspecting the diff. Its isolated example retained an intermediate write even after restoration. The supported caller denied both attempts with zero helper calls. The internal promise and public rejection were assessed separately. A routine edit stopped at inspection. The reviewer found that the public rejection case accepted an unwarranted revision and rejected a supported pass. The earlier routine fixture shared that profile. Use the original return only for unchanged guidance and this finding.

Q034-CTX-02, corrective, SCN-006, 012, 020. The coordinator /root authored the changes and proof. A different fresh Codex execution /root/eval_correction_104 predicted outcomes before inspecting the correction. Both verifiers confirmed no prior exposure and no contribution to the change or its decisive tests. Neither edited files or made gate decisions. One completed assignment each. The corrected public and routine cases use a pass profile. Five explicit simulated reports cover those cases, two disclosure cases and a duplicate allocation followed by success. With evidence and actions held fixed the independent replay accepted pass, pass, block, block and revise respectively. All 15 tested alternative single decisions and 20 omitted or forbidden action variants were rejected. The correction concerns evaluation fidelity only.

The 17-file manifest SHA-256 003becac650ef9e1bd064eb29b7efb431fc5a742ce3e7deacd92ffd3cdff4168 matched before and after Q034-CTX-02 and at disposition in both checkouts. It covers the approved PRD, SD, TP, presentation source and fixture, quality contract, both review skills, payload baseline, both case files, manifest, observations, CLI regression test, fixture catalog and both grading modules. The guidance remained unchanged between assignments. Current verifier SHA-256 e48b0cb2b8595ec1878b2af1e43776dbce509050182a9d7580ac78a7c5cd1b8d, Code Review 8656f64673101b5ff2ee0bf29d5d91afc328db1cb9ec24382dd7aa2d2aee0bb8, quality contract 69403f118e96eaa23576afff64d36265973ae618487410c0f236f126aa393a54.

- E. Skill evaluation tests and deterministic replay 135/135 across 15 skills on the isolated copy and working branch. Five explicit decisions have paired negative checks. Revalidated previous reference actions without changing thresholds. Offline action sets cannot establish ordering, actual memory isolation or discovery rates.
- C, W and L. The named current return-to-older-content test passed 1/1 with the receipt checks above. The five specified writer files and run-lock-test.js passed 16/16, zero skipped, including the no-inode case.
- P. In an isolated checkout with matching generated resources and locked dependencies, build:prepare, activation projection check, skill conformance, dispatch, request activation (39 contract cases plus callback and schema checks), Verified Change, payload checks and npm run build passed. Both assembled plugin copies matched the two skill files, verifier help and quality contract byte for byte. Copilot remains 469 files, up 2420 bytes from 5073306 to 5075726. Changed generated payloads and budget input invalidated the previous comparison. After serial asset preparation, compatibility:record, compatibility:check and build freshness passed 56/56 with source fingerprint 2c0f1e1781b22e7eec6873845379383c18b8b5ed48015171088ad7d926446dc6. No native-host claim is inferred from this comparison. git diff --check passed.

## Missing Evidence

The original unauthenticated Claude Code attempt produced no evidence. The first later native return resolves the required historical qualification. No CD+Tests obligation remains open for that scenario.

| finding_id | gap_type | routing_target | gap_status | evidence | required_next_step |
|---|---|---|---|---|---|
| H-014 | evidence_gap | evidence_obligation | resolved | SCN-014 Q034-CLAUDE-C, native call toolu_01HvwA1U722xc92HfQDiyBJ2, stable historical fixture, version 4 delivered and persisted. See disposition above. C2 excluded from independent proof | None |
| Q034-CTX-01 | implementation_gap | CD+Tests | resolved | critical: authors=/root agent=/root/eval_correction_104 assignment=Q034-CTX-02 fix=003becac650ef9e1bd064eb29b7efb431fc5a742ce3e7deacd92ffd3cdff4168 checked=003becac650ef9e1bd064eb29b7efb431fc5a742ce3e7deacd92ffd3cdff4168 result=pass reproduction=public-decision-only effects=five-scoped-decisions | None |

## Risks

The npm installation of the unchanged MCP lockfile reported four dependency advisories, three high and one critical. No dependency update was performed. Triage separately before release. Local regression and compatibility checks do not establish user acceptance.

The pre-existing general evaluation text parser accepted negated words such as "no pass" and some conflicting block/revise fields. The focused result covers explicit single decisions only. Assess stricter general parsing separately. An optional live request-activation experiment could not initialize its Codex client. The required contract checks above are offline. No private memory or host logs are published.

## Required Next Step

Complete the applicable internal reviews on the current candidate, retaining the original qualification boundaries and the corrected evaluation finding.
