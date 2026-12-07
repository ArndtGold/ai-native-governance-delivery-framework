# Brownfield Analysis: Direct Codex Companion continuation

- mode: pre_implementation_analysis
- decision: pass
- mode_slice_decision: structured_delivery
- scope: Approved TP T-001 through T-004 on the bound Run.

## Evidence and implementation path

The Codex plugin launcher supplies one AGDF_COMPANION_DATA_ROOT to the primary dispatcher and the Cockpit facade. The existing plugin hook derives the same directory from the two mcp.json declarations. The Core continuation owner can reuse existing safe contained file and atomic lock primitives in that directory. Existing Companion activity remains a projection and can expire independently of a durable pending attempt.

The Cockpit session owns the selected view, run and resource snapshot. The dedicated action must verify that binding and re-evaluate the selected Run before any send permit. The primary Codex dispatcher owns the existing governed continue_delivery path. Guard the first agent continuation there so a competing ordinary chat and the Companion flow use the same admission decision. Keep read-only dispatch paths, existing typed approvals and other host projections scoped to their current owners.

EmbeddedEntry and the existing handoff port own host capability and chat transport. DecisionEntry shows an existing context-before-message pattern. Reuse that pattern with an original-attempt claim and distinguish an accepted host message from a confirmed receiving claim. A lost response can only leave original-attempt recovery. No automatic resend or timeout-based release. Use correlated Codex activity hook evidence for qualified terminal reconciliation. Place the mock action in CompanionCard and project running, pending and current decision states through the existing read lifecycle.

## Verification and risk

Retain exact identity in the shared store and on every effect boundary. Exercise independent concurrent clients, lost replies, malformed and stale bindings, lifecycle order, and old-generation effects in disposable Runs. Validate the native candidate's actual receiving Codex turn and both paired-chat conflict variants before readiness. A missing or unqualified host capability remains unavailable in that environment. Keep the user-visible intent unchanged and re-evaluate any material divergence against the approved SD.

- context_graph_impact: link_only
- context_graph_refs: .agdf/control/CONTEXT_GRAPH.md#cg-mcp-dispatch-adapter
- required_next_step: Implement the approved tasks through the existing owners and record their verification.
