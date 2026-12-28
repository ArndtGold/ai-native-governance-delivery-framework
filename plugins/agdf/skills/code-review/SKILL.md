---
name: code-review
description: "Use this skill: evidence dimension: review the actual diff for defects, regression and security findings (supports Quality Readiness; does not replace QA). The requested effect, not discovery, decides AGDF activation."
---

# code-review

## Purpose
Produce the mandatory Code Review Report (CR) for a relevant run.

It answers:

- whether the changed code shows functional defects, security issues, regression risks, or maintainability problems that matter
- whether findings are blocking, revisable, or advisory
- which concrete evidence in files, diffs, tests, or runtime observations supports each finding
- which issues must be fixed before QA
- whether Brownfield, TP, or clean-review follow-up remains open

## Runtime Contract
Use `continuation.runtime_contracts` after `skill_continuation`. If absent: listed MCP `agdf_inspect` (`operation: contract`, `module: <name>`); else supplied schema-2 executable/argv_prefix[0] `contract --module <name>`; else bundled files below. MCP reads need no hook or shell. Missing module: stop; never infer/search for runtime.

- `../../meta/contracts/quality.md`
- `../../meta/contracts/context-graph.md`

`instruction_only`: first load `../../meta/contracts/task-target-resolution.md` and `../../meta/contracts/interaction.md`.

<!-- AGDF-REQUEST-ACTIVATION-GUARD:START -->
## Request Activation

- `owner`: `request_activation_contract`
- `path`: `meta/contracts/request-activation.md`
- `policy_version`: `1`
- `guard_fingerprint`: `sha256:af2f01f9e18a3ba1c520faf0691aa1cd4a4299bdfa027cf83651c5d14319bfdc`

Decide effect from loaded instructions before AGDF action.

Abstain silently (no AGDF call) for assessment/explanation/comparison/recommendation/review/diagnosis/advice; hypothetical/example/error/code/quoted/negated delivery language; AGDF as subject; or a read-only constraint absent other delivery. Ambiguity is read-only: answer or ask one neutral question.

Activate for any requested file/code change however small, a binding gate artefact, explicit AGDF/control-lifecycle operation or unambiguous active-run action; delivery wins mixed intent.

Invocation proof: explicit user text/trusted ephemeral action, not discovery/selection, skill load, hooks, cwd, repo/control or prior runs.

Then pick one catalog route; non-authorizing, downstream checks remain.
<!-- AGDF-REQUEST-ACTIVATION-GUARD:END -->

## Executable Dispatch

Use listed MCP `agdf_dispatch` (load deferred; host prefix allowed): `skill_id` `code-review`, `presentation_language` (optional override), `working_directory`, and only bound `target_source`/`primary_target` and `run_id`. Never search unlisted tools.
If absent/failing: supplied schema-2 executable, child-only environment, immutable argv_prefix, declared arguments; `--skill code-review`, language and working directory.
MCP: MCP reply-language override (BCP 47). Omit for a matching configured preference; otherwise supply the current request's language (explicit instruction, then dominant language, en if ambiguous). Invalid explicit tags fail; valid unsupported tags use the complete English pack. Core input remains complete.
For `--language`: Required; apply the same current-request selection and locale validation.
`target_source`: `explicit_target` if request names `primary_target`; `continued_target` if it unambiguously continues confirmed target; `current_repository` if request names this/current repo with one matching repo active. Otherwise omit the pair; cwd has no target authority.
Quote shell values as data.
For a result with `terminal: true`, the entire assistant response must consist only of host_action.text, copied verbatim. Add no question, explanation, heading, citation, link or other surrounding text; do not translate or reformat it; invoke no later tool and stop.
On skill_continuation use only its target/control. Without that tool and a valid binding: `dispatcher_unavailable`; no runtime search, environment repair
or help retries. Dispatch never authorizes.

Code-review-specific output must make actual findings, missing review scope, evidence strength, and the next required step visible.
Applicable findings must use `../../meta/contracts/quality.md` §Normalized Review Gaps. Concrete diff
defects remain Code Review findings; missing upstream constraints route to their authoritative owner.

Apply quality.md Proportionate Tests And Evidence and Verification Effectiveness And Completion to actual changed behavior: check requirement-derived expectations, meaningful defect detection and targeted re-verification of findings, including relevant side effects or justified alternatives.

## Rules
1. Review the actual diff and impacted code, not intent alone.
2. Findings require concrete evidence.
3. Prioritize correctness, safety, data integrity, compatibility, and maintainability over style.
4. Do not generate style-only noise.
5. Missing review scope or evidence must stay visible.
6. Brownfield owners and existing conventions are binding unless deviation is justified.
7. Distinguish blocking defects from fixable review findings.
8. CR does not grant QA pass.
9. Do not turn Code Review into a static requirements checklist or invent missing upstream constraints.
10. A genuinely new implementation risk uses `emergent_risk` with an explicit earliest-owner assessment.
11. Missing, unknown or contradictory classifications fail closed and stay open.

## When To Use
- after `CD+Tests`
- before `QA`
- when code changes exist
- when multiple agents or contributors touched the same area
- when a commit-near change needs explicit review evidence

## Inputs
Use what is available:

- changed files and diff
- affected neighbouring code
- test/build results
- Brownfield Analysis
- Task Plan and TP Review
- Clean Implementation Review
- runtime or UI evidence
- known risks or follow-up decisions

If no code changes are present, do not invent a CR result.

## Assign independent verification

Apply quality.md Independent verification of critical changes against the diff. Handle
routine changes with the smallest sufficient check and stop. An unresolved dependency
needs scoped investigation. For critical behavior or decisive proof only, group related
claims on the exact candidate. Check availability of a native agent, fresh context,
matching `independent-verification` skill and quality contract, eligible reviewer, source
and permissions first. Confirm execution-only capabilities within the assignment.
Do not launch a probe agent.

For critical assignments only, use **Independent verification in chat** in
`../../meta/contracts/interaction.md`. If absent from the current contracts, read
`interaction` through the Runtime Contract reader above before delegation.
As coordinator, announce a confirmed active check once. If blocked before launch,
explain the gap. If the result arrives first, skip the start.

- In Codex explicitly start a separate subagent in a fresh context for the bounded
  verification and wait for its result. Do not fork the author's conversation.
- In Claude Code explicitly delegate to a separate subagent using the native `Agent`
  tool and inspect the actual completion. Use the same brief and evidence rules.

Use the active host only. No model switch is required. Supply the matching verifier
instructions and quality rules directly or by exact package reference. Bind the target,
Run, revision, approved rule, purpose, scenario, scoped diff and dependencies, contributors
and clean commit or immutable snapshot including relevant untracked inputs. For corrections
include finding ID and original steps. Withhold the author's verdict, explanation and pass
summary. Never pass prepared control writes or approvals. Restrict writes to disposable
fixtures. No repairs, real Run mutation or nested delegation.

Associate the actual thread or invocation with the return, using a local reference if the
host exposes no ID. Compare prediction and observation against the rule, before/after inputs,
current candidate and neighboring risks. Check for prior verdicts in the actual starting
context, including host memory. Separate useful observations from independent proof.
Account for each critical discrepancy, including intermediate failures. Confirm the
affected boundary before reporting user impact. Preserve any narrower proven defect.
An observed failure opens or retains a finding. Recheck a critical correction on its own
revision. Record the evidence under quality.md Code Review evidence. Check for omissions
even when all declared fields are valid.

Report the assessed outcome in the main chat using the same assignment role.
Reconcile the original invocation on resume before announcing anything. Keep
technical attribution in the report. The verification outcome is distinct from
the review verdict below.

Allow at most one retry per assignment on the same candidate, only for a transient failure
confirmed to have ended without usable evidence. Check the original task first. Never
duplicate a running or unknown task. Missing prerequisites, conflicts, denied access and
product failures get no automatic retry. Record the cause and attempts, retain the gap
and give one recovery action. Continue unaffected work.

## Workflow
1. Inspect the changed files and directly impacted neighbours.
2. Check correctness, edge cases, and error paths.
3. Check security, data handling, and state ownership risks.
4. Check regression and compatibility risks.
5. Check maintainability only where it creates real defect or change-risk exposure.
6. Apply the assignment and evidence rules above before deciding.
7. Classify the overall result:
   - `pass`
   - `revise`
   - `block`
   - `not_applicable`
8. Set exactly one required next step.

## Output
Use this compact structure:

```text
## Code Review
Stage the actual report and record through bound `agdf_record/step.record` (step `review`).
If that MCP group is unavailable, use the supplied validator's `run-step --step review --decision <pass|revise|block> --evidence`.

- decision: pass | revise | block | not_applicable
- findings:
  - [severity] file/path - issue - evidence
- missing_evidence:
- risks:
- required_next_step:

## Evidence
State the impact and observation. Include the Quality Contract's preventive lines only
for declared critical claims. Link the bounded return and its limits here.
```

When findings exist, append:

```text
## Normalized Findings
| finding_id | gap_type | routing_target | gap_status | evidence | required_next_step |
|---|---|---|---|---|---|
```

Use the shared Quality Contract for meanings and routes; do not copy its complete mapping here.

## Decision Guidance
- `pass`: no meaningful review finding remains evident in reviewed scope.
- `revise`: fixable correctness, regression, or maintainability issues remain.
- `block`: a hard defect, security risk, data-integrity risk, or unresolved critical uncertainty remains.
- `not_applicable`: no code changes were present for review.

### Compact Chat Output

At `pass`: one line — `Code Review: pass — <one-line summary>; <report reference>`.
At `revise`/`block`: show blocking findings with file references. Full report remains in durable file or inline evidence as specified.

## Forbidden
This skill must not:

- decide final QA
- accept a green build as sufficient review evidence
- hide missing review scope
- generate style-only findings
- duplicate TP Review or QA as if they were the same step
- invent a requirement, design decision or plan obligation to justify a finding
- silently repair or reclassify an invalid normalized finding
