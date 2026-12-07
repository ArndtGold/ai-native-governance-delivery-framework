# Code Review: Companion gate and refresh recovery

- decision: pass
- scope: Actual diff in CompanionCard.tsx, CompactCockpit.tsx, feedback.tsx and corresponding UI tests.
- findings: No actionable defect remains in the reviewed diff.
- evidence: The headline uses the evaluation gate for current Runs and marks retained gate data as last known. The callback uses existing selected-route reload and is unavailable while busy, expired or invalid. Activity uncertainty sits inside the existing Details. Stale reads and successful replacement are tested. 398 Vitest, 8 HTTP and 9 scoped Core tests passed.
- missing_evidence: Native Codex host observation.
- risks: Narrow layout and accessibility are addressed by the in-notice button and test fixture; synthetic host checks have a distinct proof scope.
- required_next_step: Continue required quality reviews.
