# Brownfield Analysis: MCP dependency remediation for PR #105

Gate: Brownfield Analysis
Mode: pre_implementation_analysis
Status: done
Owner: Codex
Date: 2026-12-26

## Decision
- decision: pass
- scope: [Approved TP](TP.md) on codex/release-0.34.0 at 3df33bebbd6192872597fda2c75ce9ddd902b4d6. All seven tasks fit the existing owners.
- evidence: [PRD](PRD.md), [SD](SD.md), [Brownfield Review](BROWNFIELD_REVIEW.md), source inspection below and a working tree with only this new Run untracked.
- missing_evidence: No missing prerequisite for implementation. Candidate audits, runtime results, independent review and subsequent PR checks remain outstanding.
- required_next_step: Capture baseline results and implement the approved remediation and tests.

## Reuse and compatibility

1. Use the existing manifests and locks in packages/mcp-server and packages/control-ui. Keep the 0.34.0 local dispatcher build prerequisite. The UI builder consumes the same affected packages independently. Keep the Node client development-only and the browser resources self-contained.
2. Share inventory and version checks through packages/core/lib/runtime/plugin-provenance.js. Extend the measured paths and the existing staging and inspection owners in packages/cli/lib/mcp-lifecycle. The 2.0.0 assumptions in package.js, plugin-runtime.js, profile.js and service.js must agree with capability metadata. Preserve prior identities for historical inspection and prevent a stale same-version root or override from gaining verified status. No schema or user data migration.
3. Reuse scripts/write-mcp-sdk-digest.mjs, scripts/sync-plugin-mcp.js and scripts/verify-ci.mjs. The generator follows the lock but the reader measures a fixed set. Check the two independently and use the same validated paths on creation and reuse. Keep existing ownership and release checks.

## Test impact

Extend existing SDK digest, provenance and lifecycle fixtures. In particular scripts/support/plugin-mcp-fixture.js currently copies three paths. Assert the real four dependencies separately. Prove refusal, unchanged clean reuse, repair and distinction of retained roots with a disposable launcher. The archive checks use owned-runtime.js and a prepared SDK. Also test real npm resolution, both protocols and resource gating on the candidate. Keep the separate reviewer independent of the change and its decisive evidence. Only current CI can close the Windows gap.

## Context Graph Impact

- memory_target: scope_artifact
- memory_reason: These version and package observations implement the existing trust contract.
- memory_refs: TP.md and this Run's implementation and review evidence
- context_graph_impact: none
- context_graph_refs: CG-MCP-DISPATCH-ADAPTER, CG-QUALITY-CONTRACT
- context_graph_reconciliation: not_applicable
- context_graph_required_action: none
- context_graph_gate_effect: none
- context_graph_evidence: Existing owners and boundaries remain in force. Reassess if the integration contract changes.
