# How AGDF capabilities work together

**English** · [Deutsch](10-agdf-faehigkeiten.md)

**Which promise to a user could a code change break, and how would we know?**

AGDF connects requirements, decisions, planned checks and recorded evidence. Additional
scripts in the framework's own repository identify dependencies between selected files.
Developers and reviewers still connect a particular function to the acceptance criterion
it implements.

**As of 20 December 2026.** This chapter describes the source examined for the German
edition, including changes in progress at the time. The linked tests show what the
repository checks. See the [guide to interpreting evidence](lesestand-und-nachweise.md)
(in German) for the limits of claims about a particular installation or host.

## What happens when you click?

**Continuing a run in PIT never grants approval.** The Codex companion normally offers
“Run fortsetzen” (Continue run). When a decision is due, it offers “Entscheidung im Chat
anzeigen” (Show decision in chat). You can open the proposal and decide separately.
How can we verify that promise if the code behind the button changes?

![The left branch traces the rule to a planned scenario. The right branch follows the code to a repository test. Reviewers connect the two by hand.](diagrams/11-agdf-capabilities.svg)

[Open the full diagram](diagrams/11-agdf-capabilities.svg) ·
[Graphviz source](diagrams/11-agdf-capabilities.dot)

The left side shows what the plan requires the test to demonstrate. The right side
shows what the MCP test actually compares. **The dashed line is a judgment made by
developers and reviewers.** They decide whether comparing files covers the criterion
and what still needs to be observed in the host. Automating that link is a
[proposal](#a-possible-link-from-code-to-evidence).

| Question about the change | Where to look |
|---|---|
| What may the click do? | [Governance](#1-governance) covers the handoff and human approval. |
| Where is the rule recorded? | [Project knowledge](#2-project-knowledge) identifies the decision and its source. |
| What should the test demonstrate? | [Traceability](#3-traceability) connects a criterion, a design decision, a task and a scenario. |
| Which approvals survive a revision? | [Change impact](#4-change-impact) determines what needs another review. |
| Which files should I inspect? | [Code analysis](#5-code-analysis) identifies technical dependencies. |
| What does an existing report still prove? | [Evidence validity](#6-evidence-validity) relates the report to the versions it covered. |

## 1. Governance

The [gate check](../../packages/core/lib/control-evaluation/gate-check.js) reads the state
of a run to determine the next permitted step. A person approves a specific version of
the material they saw. The [continuation contract](../../packages/core/lib/control-inspect/cockpit-contract.js#L59)
lets the companion prepare and initiate a handoff. The person retains the decision.

- The [button](../../packages/control-ui/src/mcp/CompanionContinuationAction.tsx#L90)
  distinguishes continuing work from displaying a decision. The
  [UI test](../../packages/control-ui/test/companion-continuation.test.tsx#L218) checks that the
  request to display the decision contains no approval statement.
- The [MCP test](../../packages/mcp-server/test/companion-continuation.test.js#L105)
  expects the phase `presentation_required`. It compares the test project's files
  before and after the handoff. They must be identical.

Only observation in a real session can establish whether the host accepts the
request and shows the right version. The [system boundaries](01-systemarchitektur.md#5-regel-prüfung-und-durchsetzung)
(in German) explain which actions AGDF can control.

## 2. Project knowledge

Before selecting a delivery path, the [Brownfield Review](../../plugins/agdf/control/templates/artefacts/BROWNFIELD_REVIEW.md)
identifies existing owners, affected execution paths, risks and missing evidence.
In a [structured workflow](../handbook/en/03-common-workflows.md#brownfield-review-and-path-selection),
the Brownfield Analysis examines the parts of the existing system that
the approved task plan touches before implementation begins.

Two records help the next team member recover that knowledge after a run ends.

- The [source register](../../.agdf/control/SOT_REGISTRY.md#physical-package-ownership)
  identifies each authoritative source and its consumers. In this example, Core owns
  the rules, Control UI owns the interface and the server owns the MCP connection.
- The [Context Graph](../../.agdf/control/CONTEXT_GRAPH.md#cg-mcp-dispatch-adapter)
  explains why a decision applies. The node `CG-MCP-DISPATCH-ADAPTER` connects
  components and earlier observations to a rule. A reference to an action by itself
  grants no permission to take it.

People and agents maintain the links under the [Context Graph contract](../../plugins/agdf/meta/contracts/context-graph.md).
At closeout, [Core](../../packages/core/lib/control-evaluation/closeout-readiness.js#L92)
checks the project knowledge record. A [closeout test](../../packages/core/test/run-closeout-command-test.js#L252)
shows that a reported `open_gap` blocks completion. Reviewers still need to decide
whether the graph captures every relevant decision.

## 3. Traceability

The [Delivery Map](../../plugins/agdf/meta/contracts/control-scaffold.md#delivery-map)
shows which documents depend on one another, where evidence is missing and which
risks the team has recorded. [Core](../../packages/core/lib/control-evaluation/delivery-map.js#L21)
reads the [registered relationships](../../packages/core/lib/control-evaluation/delivery-relationships.js).
They lead from the user requirement (UR) through the product requirements document
(PRD), solution design (SD) and task plan (TP) to the QA report that assesses the plan.

For documents using `criteria-chain-v1`, AGDF also checks links between individual
criteria and later decisions. The following **illustrative IDs** trace the PIT rule.

| Record | Example entry |
|---|---|
| PRD criterion `AC-001` | Opening a decision leaves approval status unchanged. |
| [SD decision](../../plugins/agdf/control/templates/artefacts/SD.md#7-acceptance-traceability) `SDD-001` | The handoff only requests that the host display the proposal. |
| [TP task](../../plugins/agdf/control/templates/artefacts/TP.md) `T-001` | Check the handoff when a decision is pending. |
| TP scenario `SCN-001` | Open the decision. The host receives a request to show the proposal and the stored run stays unchanged. |
| TP evidence to collect | Result of the MCP test comparing the files before and after the handoff. |

Core checks the IDs in the [design](../../packages/core/lib/control-evaluation/traceability-readiness.js#L158)
and [plan](../../packages/core/lib/control-evaluation/traceability-readiness.js#L225).
Each scenario needs a known task, an expected outcome and an evidence source.
A [negative test](../../packages/core/test/artifact-readiness-test.js#L180) substitutes
`SDD-404` for a valid decision ID. The broken link blocks approval. A complete plan
still leaves open whether anyone actually ran the test.

## 4. Change impact

When revising approved material, first ask **which statement changes earliest in
the chain**. Renaming a button and changing what it may do can have very different
consequences.

Suppose the product criterion stays the same, but the team replaces an approved
technical decision in the design. The [revision preview](../../packages/core/lib/control-state/run-revision.js#L170)
requires a reason for retaining each earlier source. Once reviewers confirm that
the requirement and product specification are unaffected, both keep their approvals.
Applying the revision reopens the design and task plan for approval. The code and
test files remain in place. The team reassesses evidence of implementation and
the affected reviews against the new plan.

The [impact calculation](../../packages/core/lib/control-state/run-source-revisions.js#L108)
identifies which links lose their validity and which approvals need renewal,
including quality assurance (QA) and user acceptance testing (UAT). It applies the
[revision rules](../../plugins/agdf/meta/contracts/gate-transition.md#L73).
The [revision test](../../packages/core/test/run-source-revisions-test.js#L95)
checks that earlier approvals survive and that an outdated proposal is rejected.
Reviewers must explain their judgment about whether the product promise itself changed.

## 5. Code analysis

Two specialized checks help develop **AGDF itself**. They run in this repository.
Installing AGDF in another project does not create a general index of its code.

| Check | What it covers |
|---|---|
| [Package boundaries](../../scripts/check-package-boundaries.mjs#L12) | Acorn reads imports and re-exports in JavaScript modules under `packages/core/lib/`. The script checks allowed dependencies, missing targets and cycles. The [architecture job](../development/verification.md#inspect-or-reproduce-ci-work) runs it on pull requests and pushes to `main`, as does the [clean checkout test](../../scripts/test-clean-checkout.mjs#L20). |
| [Host check dependencies](../../scripts/host-compatibility/run.mjs#L79) | `sourceClosure` follows local files from selected entry points and resolves `#agdf-core`. Computed imports require a mapping in the [manifest](../../evals/host-compatibility/manifest.json#L44). [Tests](../../scripts/host-compatibility/test.mjs#L181) cover cycles and missing mappings. |

Starting at the [MCP dispatcher](../../packages/cli/lib/mcp-dispatch-runtime.js#L51),
`sourceClosure` finds [`cockpit-session.js`](../../packages/core/lib/control-inspect/cockpit-session.js).
To see who calls the session service, inspect the [Cockpit path](../../packages/cli/lib/mcp-dispatch-runtime.js#L54)
and the [decision path](../../packages/cli/lib/mcp-dispatch-runtime.js#L195).
The file list alone cannot identify those calls.

A [local CodeGraph experiment](../development/codegraph-versuch-2026-12-20.md) (in German)
explored what a symbol index might add. With a path mapping for `#agdf-core/*`,
CodeGraph found all 7,795 static call sites in the sample. In a separate check it
missed both calls through a dynamically loaded module. Test selection still needs
to account for execution paths and the behavior users rely on.

## 6. Evidence validity

A review covers a specific version of the work. [Evidence bindings](../../packages/core/lib/control-state/evidence-bindings.js#L27)
connect the report to the run, the operation that recorded it and the artifacts
it relied on. Paths, statuses and checksums let Core [verify the association again](../../packages/core/lib/control-state/evidence-bindings.js#L104)
when the report is read.

| Result | What it means for a reviewer |
|---|---|
| `current` | The sources still match. Check the verdict and the scope of the report as well. |
| `superseded` | A recorded version has been replaced. The earlier assessment remains available as history. |
| `applicability_unknown` | The association is uncertain, for example because the report is missing or altered. Resolve the gap before reuse. |

The [evidence binding test](../../packages/core/test/evidence-bindings-test.js#L36)
changes the implementation and test report (`CD+Tests`). The earlier code review
then ceases to count for the new version. Even with a current binding, reviewers
must check whether the test covers the relevant environment and the claimed
behavior. See the [quality contract](../../plugins/agdf/meta/contracts/quality.md#proportionate-tests-and-evidence).

## A possible link from code to evidence

Imagine changing `createCockpitSessionService` and navigating directly from that
function to the promise it affects and the last applicable test report. That would
bring the six capabilities together in three pairs.

1. **Code analysis and project knowledge.** A search could suggest affected
   functions, callers and related entries in the source register or Context Graph.
   Unresolved execution paths would need to remain visible.
2. **Governance and change impact.** A reviewer could confirm which decision the
   function implements. A change to the handoff could then highlight the distinction
   between continuing work and granting approval.
3. **Traceability and evidence validity.** A view could show the test function and
   latest execution for each criterion and scenario. Reviewers could use the source
   version and test environment to decide whether the result still applies. Existing
   decision paths would continue to govern approvals.

**Automatic mapping remains a proposal.** The experiment introduced no CodeGraph
dependency and left AGDF's approval and test rules unchanged.
