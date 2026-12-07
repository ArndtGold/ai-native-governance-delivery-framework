# Brownfield Analysis: Companion gate and refresh recovery

- mode: pre_implementation_analysis
- decision: pass
- mode_slice_decision: structured_slice
- scope: Approved TP T-001 and T-002.

## Evidence and reuse

CompanionCard.tsx derives gate, activity and next-step text from existing Run data. Keep the existing card and reuse its gate formatting and next-step presentation. Move the missing live activity explanation into existing Details. Keep the retained gate labelled using the existing reading status.

CompactCockpit.tsx omits its header RefreshControl in Companion mode and passes an existing onReload callback to the Companion menu. ReadingFeedback suppresses ordinary source-change feedback in expectation of the shared header control. Expose a Companion-only retry at the visible feedback, reuse the same reload handler and eligibility rules, and retain existing session-expired guidance. App.tsx reloads the route using the existing navigation path and state reducer. Cockpit session and document validation are sufficient as-is.

## Regression and evidence

Use UI tests for all gate labels, details-only activity uncertainty, stale snapshots and failed or successful reload. Verify existing Core scoped reads and type checking. Live narrow-host validation depends on available host tooling. No alternate state or recovery owner is needed.

- context_graph_impact: none
- required_next_step: Implement approved TP tasks and record their verification.
