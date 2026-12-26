# CD+Tests — Critical changes and independent verification
Status: block
- decision: block

Implementation and local checks are complete for the tested scope. Two native Claude Code returns for SCN-014 now exist and support case C. T-007 stays open until an owner who did not contribute to aea4bf15 decides whether their independence is sufficient (H-014). Keep QA, UAT, release and any merge recommendation open.

## Scope

Run run-6bfe6b00-a185-4d8f-9dc7-9da5a2f5dd25, UR 1, PRD 4, SD 5, TP 1. Working branch codex/quality-0.34.0 at 07a7d636c3a4a157aaf4e98b1c64f151fc04ad5d plus local changes. AGDF package version remains 0.33.1. Node 22.22.3 on macOS 15.7.7 x86_64. This report covers local implementation and verification only.

- T-001 / SCN-001. The Quality Contract defines five impact questions and a stop rule. SD, TP and Task Plan Review connect requirement to negative case, affected state and decisive observation. A valid index prefix alone misses a conflicting later entry. The paired plan requires the conflicting staging tree and Run bytes to survive.
- T-002 and T-004. One optional independent-verification skill, help and catalog entry. Code Review commissions a fresh execution for critical scope only. The agent predicts and observes. Code Review retains finding ownership and QA checks omissions and effects. The code-review, qa-gate, delivery-closeout and release-or instructions retain existing authority. No automatic provisioning.
- T-003. Both ordinary CR writers in run-steps.js call codeReviewSubmissionDiagnostics in normalized-gaps.js. It reuses the bounded prior read, normalized finding rules and existing report lexer. Source references are opaque. Missing previous open IDs, changes of classification or route and invalid new evidence fail before publication. Existing history and the narrow OR path retain their scope. A critical UR resolution links to the required intent or scope assessment.
- T-005. The closeout contract checks a combined comparison, description, actual target, head and CI. A new critical interaction goes to Code Review. Each Run outcome retains its scope.
- T-006. Corrected the projection script root and shortened generated discovery phrasing. The activation evaluation schema derives skill names from the catalog. The measured Copilot budget covers exactly the observed content. CG-QUALITY-CONTRACT now points to the owners and fixtures.
- T-007. Historical controls, Codex delegation and two native Claude Code delegations observed below. The independence assessment of the Claude Code returns remains pending.
- T-008. The current critical diff received an independent observation. Formal review, QA and any later handoff remain separate.

## Evidence

### Current preventive assignment Q034-CURRENT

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

Independence. In C2 the host automatically supplied the project memory index, which contained the earlier "PASS with limits" for SCN-014 and a note that a version number defect had been fixed. It contained no expected version. The agent disclosed this before its first action. TP SCN-006 asks for a fresh eligible assessment when a verdict leaked. Coordinator proposal, not a decision: the first return meets SCN-014 on the same fixture as Codex without this exposure, and the second supports the behavior on the current source but is not a verdict-free proof by itself.

Limits. Native discovery and start through the `Skill` tool were not shown. "Displayed" means delivered text, not rendering in a chat window. Case C asserts the version number of the repeated presentation, not its heading. The seal is checked by the product's own validator without a negative control in this case. Windows only, one language, one document type.

### Comparison of the candidate with aea4bf15

Between 2b30cc57 and aea4bf15 only three files changed under packages/core and plugins/agdf: packages/core/lib/control-state/run-presentation.js, packages/core/test/revision-candidate-test.js and plugins/agdf/meta/copilot-payload-baseline.json. Skills and contracts are unchanged. The correction and its own independent checks belong to the completed run-ec19d57b-e4d1-4dcd-9836-fa5df7a850e9, including the accepted remaining cases in its OR.md. The earlier results in this report keep their original source identities. Payload is now 5073306 bytes in 469 files. PR CI on aea4bf15 passed 194 of 194 checks.

### Local tests and scope controls

- W and L. The five TP writer files passed 6/6 in the initial run. The independent final focused writer rerun covered the added UR-reference and prior classification checks. A separate disposable extraction using createRun submitted only a preventive claim without a table through review and internal CR. Both accepted, stored the line and reread no normalized rows. The revision, recovery and run-lock files passed 27/27. The simulated ino = 0 test observed AGDF_FILE_IDENTITY_UNAVAILABLE at lock acquisition and late atomic write, unchanged old data and no pending or temporary files.
- E. Skill tests and deterministic replay passed 131/131 across 15 skills, including 18 new cases. Activation checks passed 39 cases, projection, callback ordering and host observation schema. Conformance, dispatch, Verified Change and payload tests passed. These are fixtures and contract checks. They do not prove native delegation.
- SCN-009–010 and 020–022. In the simulated coordinator exercise, an eligible success uses one attempt. A confirmed ended transient failure followed by success or another ended failure uses two total. On a second failure retain a gap. Running, unknown, denied or product-failure returns use one attempt and zero retries. A known conflict or missing prerequisite uses zero attempts. A typo and link repair stop at diff and destination inspection. Removing a decisive assertion triggers a focused check. No extra Quick or Verified Change gate. A mixed in-memory review accepted a successful display claim and failed receipt claim linked to F4. Dropping F4 or using stale replay evidence was refused. A matching v4 corrective replay was accepted. These were controlled outcomes, not additional live executions.
- SCN-015–019. In a disposable combined fixture a string writer and strict display passed individually and together while the reader normalized numbers. A third, unassigned reader change removed conversion and the joint check failed. The combined recommendation stays open for scoped review. An incomplete file page or mismatched CI also prevents a positive recommendation. Replacing the incorrect successful ino = 0 claim with explicit refusal clears that discrepancy alone. The described interaction still needs correction. No PR was assessed or mutated. Local matrix inspection gave 192 CLI and 102 MCP entries at scope all. These counts describe the plan only.
- SCN-011 and distribution. Projection write and check, build:prepare, package assembly and npm run build passed. Both host manifests use matching skill, help and contract content in the shared plugin. Discovery totals 2888 of 3000 bytes. The reviewed Copilot projection grew by one file and 36158 bytes to 469 files and 5068475 bytes without reserve. The compatibility source change required a fresh local comparison. compatibility:record and compatibility:check passed 56 scenarios with no conformance changes, fingerprint f69ffd980cb03bf0dde1a4360914c8d27812c7a2ba6883c2bf4c24664b2cc8ce. git diff --check passed.
- SCN-023. Inspected sample wording against BRAND.md 960aeb2f12e3e17fea2fb8309045c76fb7b4c6d037f6cd62d59ecbbcf204d6f9. The mixed example must distinguish a supported display from an open receipt failure and request a correction replay. The handoff must keep the remaining interaction open after a wording repair. The actual later review and QA fidelity checks remain due.

## Missing Evidence

During the original implementation Claude Code 2.1.193 reported loggedIn false and authMethod none, so no native Agent execution was available for SCN-014. The two later native returns above close that execution gap. What remains is the independence assessment, which the Claude Code coordinator cannot make as a contributor to aea4bf15.

| finding_id | gap_type | routing_target | gap_status | evidence | required_next_step |
|---|---|---|---|---|---|
| H-014 | evidence_gap | evidence_obligation | open | T-007 SCN-014 has two native Claude Code returns supporting C, Q034-CLAUDE-C and Q034-CLAUDE-C2. Their combined independence is not yet assessed because C2 saw an earlier verdict | An owner who did not contribute to aea4bf15 assesses both returns. If sufficient, resolve H-014 and record CD+Tests. If not, run case C once in a new Claude Code session without project memory and with an uninvolved coordinator |

## Risks

The npm installation of the unchanged MCP lockfile reported four dependency advisories, three high and one critical. No dependency update was performed. Triage separately before release. Local regression and compatibility checks do not establish user acceptance.

## Required Next Step

Assess the independence of the two Claude Code returns for H-014 on the current candidate. Confirm the comparison with aea4bf15, retain applicable results under their original source, record CD+Tests, then complete the existing reviews and QA when eligible.
