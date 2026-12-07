# OR: Preserve concurrent approval requests in the Companion journal

Run: run-212da23d-c020-4d89-bbc3-f069f78997e9
Report mode: OR-lite

## Result
PR #89 contains commit af6be41b15a594c24cb4e7c9ec33f9190ffa4ad3. Approval-request observers now tolerate transient contention at both the reservation and journal append. Independent requests are recorded once each and repeated requests still produce one event. The GitHub workflow completed successfully for the verified PR head.

## Evidence
The new regression failed on the preceding commit. With the corrected source, a 650 ms delayed write gave two successful independent observers and two persisted events. The packaged MCP suite passed for both facade variants, plugin generation and direct server. The Core lock suite, 11 event tests, 12 diagnostic tests and all 56 compatibility scenarios passed. The Code Review records the exact package-size adjustment and acquisition behavior. GitHub Actions run 47636469047 (AGDF Guardrails #850) passed all 193 jobs, including the previously failing Windows Node.js 22 job 146040779809. Its log confirms that the concurrent-request regression and all four journal paths executed successfully. Source and diff: https://github.com/ArndtGold/ai-native-governance-delivery-framework/commit/af6be41b15a594c24cb4e7c9ec33f9190ffa4ad3 . CI: https://github.com/ArndtGold/ai-native-governance-delivery-framework/actions/runs/47636469047 .

## Risk
A continually unavailable file can still exhaust the two-second budget per approval lock. Observer failure is isolated from the gate decision. The old Windows job did not identify a specific filesystem delay.

## Next Step
The requested correction, push and CI verification are complete. PR #89 remains open for its existing review process.