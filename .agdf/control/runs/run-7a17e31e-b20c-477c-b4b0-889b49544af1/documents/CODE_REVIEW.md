# Code review of gate revisions and the Companion

## Decision
- decision: pass

## Reviewed scope and basis

Reviewed the production Run candidate on dcdcf176 with the two current working-tree fixes captured in QA-2026-12-05/Gepruefte-Dateien.json. Inspected the cumulative PR paths in CLI hook selection, presentation, approval, document-version receipts, journal and Codex display binding, Companion reader/card, package assembly and localized contracts. Reused the prior scoped reviews of db1d197d and 3cea3d6a for their unchanged fixes. The current review covers the cumulative Run and directly rechecked both corrected entry points.

## Correctness, recovery and compatibility

- CompanionCard derives a matching source through the existing registered-resource lookup, including state, revision, Run and digest. An outstanding step with no readable SD leaves the approval command and human turn unavailable. A refreshed valid SD restores them. Independent human questions and existing UAT material still use their own paths. No click or read records a gate approval.
- The Core renderer uses the same canonical newline/BOM handling as compareRevisionLines and slices one-based proposed ranges against the bound replacement. Marking each line as added or removed preserves spaces, blank lines and literal source fences. Replacement, insertion and empty-sided hunks are supported. The complete candidate, persisted prior presentations and resulting document digests continue through the existing record format and validation.
- Approval validates the latest bound presentation, completed delivery, reviewed capsule and actual base. The existing lock and transaction jointly publish source, history, evidence and ordinary approval. Idempotent retries use the stored operation receipt. The updated 22-cell matrix, CRLF/BOM cases, six interruption points and packaged MCP check exercise these paths. The review found no new authority path or independent version store.
- CLI trust selection checks the exact runtime command and uniqueness; an observed trusted companion hook by itself cannot certify the runtime check. The operational event feed retains unknown evidence as unknown. Source/version assertions are scoped to the current Run and expired activity cannot confirm another Run.
- Green regression results and the scoped human PRD-4 receipt are in CD_TESTS.md. Positive native installation identity, matched desktop shortcut and complete native heading/row sequence are separate verification obligations. Exact native model-forwarded text was not requalified by the source replay.

## Normalized Findings

| finding_id | gap_type | routing_target | gap_status | evidence | required_next_step |
|---|---|---|---|---|---|
| CR-SD-PROMPT | implementation_gap | CD+Tests | resolved | The original app regression displayed Approval SD before the resource existed. The corrected test in companion-reading.test.tsx covers its absence and return after registration. | none |
| CR-REVISION-LINES | implementation_gap | CD+Tests | resolved | The native PRD 1/2 capture lacked both proposed lines. The corrected Core presentation reproduces all four original diff lines with exact spaces and the integrated revision matrix passes. | none |

## Handoff

Continue with plan coverage, solution integrity and the QA assessment of native evidence. Code Review covers correctness of the inspected candidate and does not qualify the native host.
