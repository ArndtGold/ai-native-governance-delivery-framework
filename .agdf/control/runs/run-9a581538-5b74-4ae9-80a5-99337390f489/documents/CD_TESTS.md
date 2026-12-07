# CD+Tests: Companion gate and refresh recovery

- decision: pass
- T-001: CompanionCard renders the confirmed gate above the next step and confines unavailable activity to Details. All eight delivery gates, additional Brownfield and unknown gate labels, waiting, completed and stale states are covered by the Control UI suite.
- T-002: CompactCockpit supplies the existing reload to ReadingFeedback in the Companion view. The interaction test triggers a source change, verifies retained CD+Tests and an in-view retry, repeats the failure and confirms transition to QA on success. Session expiry retains reopening guidance.
- Evidence: npm test from packages/control-ui passed 8 HTTP tests and 398 Vitest tests. npm run typecheck passed. node --test packages/core/test/cockpit-scoped-read-test.js passed 9 tests covering exact snapshot and revision bindings. npm run build:mcp passed. git diff --check passed.
- Scope: Local source and build. Native Codex plugin installation and native host observation are separate from these checks.
