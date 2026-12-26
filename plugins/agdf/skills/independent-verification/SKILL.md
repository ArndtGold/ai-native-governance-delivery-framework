---
name: independent-verification
description: "Use this skill: independently challenge assigned critical changes or replay a critical failure after correction (evidence only, no repair, delegation or gate decision). The requested effect, not discovery, decides AGDF activation."
---

# Independent verification

## Purpose

Work as the separate reviewer for a specific critical change. Return your own observations
to Code Review. Use the same evidence standard in Codex and Claude Code.

## Runtime Contract
Use `continuation.runtime_contracts` after `skill_continuation`. If absent: listed MCP `agdf_inspect` (`operation: contract`, `module: <name>`); else supplied schema-2 executable/argv_prefix[0] `contract --module <name>`; else bundled files below. MCP reads need no hook or shell. Missing module: stop; never infer/search for runtime.

- `../../meta/contracts/quality.md`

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

Use listed MCP `agdf_dispatch` (load deferred; host prefix allowed): `skill_id` `independent-verification`, `presentation_language` (optional override), `working_directory`, and only bound `target_source`/`primary_target` and `run_id`. Never search unlisted tools.
If absent/failing: supplied schema-2 executable, child-only environment, immutable argv_prefix, declared arguments; `--skill independent-verification`, language and working directory.
MCP: MCP reply-language override (BCP 47). Omit for a matching configured preference; otherwise supply the current request's language (explicit instruction, then dominant language, en if ambiguous). Invalid explicit tags fail; valid unsupported tags use the complete English pack. Core input remains complete.
For `--language`: Required; apply the same current-request selection and locale validation.
`target_source`: `explicit_target` if request names `primary_target`; `continued_target` if it unambiguously continues confirmed target; `current_repository` if request names this/current repo with one matching repo active. Otherwise omit the pair; cwd has no target authority.
Quote shell values as data.
For a result with `terminal: true`, the entire assistant response must consist only of host_action.text, copied verbatim. Add no question, explanation, heading, citation, link or other surrounding text; do not translate or reformat it; invoke no later tool and stop.
On skill_continuation use only its target/control. Without that tool and a valid binding: `dispatcher_unavailable`; no runtime search, environment repair
or help retries. Dispatch never authorizes.

## Assignment boundary

Use quality.md Independent verification of critical changes. The coordinator supplies a
bounded task, the applicable contract and package identity, target, Run and revision,
approved criterion, scenario, affected dependencies, contributors and exact candidate.
For a correction also require the stable finding ID and original reproduction.

A delegated check stays inside the existing assignment. Never forward a prepared write
or start a Run. For an explicit direct invocation follow the activation and dispatch
rules above. Without an assigned critical scope and eligible independent execution,
state the missing prerequisite and stop. Return routine edits to normal review.

## Procedure

1. Confirm independence from the change and its decisive proof. Check the starting
   context, including automatically supplied memory. If it reveals a prior verdict
   or proposed solution, return the affected gap before testing. Disclose only the conflict.
   Confirm access to the named source and permitted focused check.
2. Derive and record the expected observable outcome and a concrete way to disprove
   it from the approved requirement before consulting the author's assessment.
3. Match the clean commit or immutable snapshot, including tests and relevant untracked
   inputs. Inspect the scoped diff and dependencies. A branch label alone is insufficient.
4. For prevention try the most informative counterexample even when no failure is known.
   For correction replay the original failure on the corrected candidate. Where replay
   is unsafe or impractical, independently assess the alternative under quality.md,
   record the reason and limits and leave any unsupported effect open.
5. For history-dependent behavior use a minimal sequence. Compare expected and actual
   effects before advancing. Preserve each discrepancy. Inspect promised storage or
   rendered output directly. Check an internal symptom at the relevant entry point
   before attributing user impact. Recheck source identity and discard affected
   results on drift. Share setup across claims and stop at sufficient evidence.
6. Return one assessment per claim or finding. Distinguish support, observed failure
   and missing evidence. A preventive success needs no finding. Name a concrete
   failure sequence or the missing observation and one next action when unresolved.

Use disposable data and isolated copies for checks that write. Stay within existing
permissions. Do not repair the product, edit decisive proof, change the real Run,
record a decision, delegate further, merge or publish. If access or isolation is
insufficient, return the gap without widening permissions.

For a concrete doubt consult the relevant scenario question from `task-plan-review`,
the ownership check from `clean-implementation-review` or the dependency guidance from
`brownfield-analysis`. Do not dispatch those workflows or issue their reports.

## Evidence return

Give the coordinator the host, task reference, skill or package version, reviewer,
criterion or finding, purpose, source checks before and after, prediction, action
actually performed, observation, relevant effects, evidence reference, limits and
conclusion. Keep secrets and conversations out. Only Code Review records disposition.
This return cannot grant QA, human approval or release authority.
