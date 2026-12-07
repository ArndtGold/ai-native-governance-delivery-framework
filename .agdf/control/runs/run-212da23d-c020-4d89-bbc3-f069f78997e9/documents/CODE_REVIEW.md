# Code Review: concurrent approval requests in the Companion journal

## Decision
- decision: pass

## Reviewed change
The journal's approval reservation and append can now each wait up to two seconds during retryable lock acquisition. Each observer preserves the original operation identity. General events retain the earlier acquisition budget. The shared primitive only retries before the critical section starts. The operation key, capacity, expiration, file formats, lock release, error isolation and conservative treatment of an uncertain append remain intact. Inspection included journal.js, owned-file-lock.js, fs-swap.js, the affected MCP test and the generated compatibility evidence. No defect requiring revision remains in this diff.

## Evidence
The new regression failed on the original code under a real contended reservation lock. The independent two-writer probe with a 650 ms delayed rename produced true/false and one event before the change, then true/true and two events afterward. The regression exercises both physical locks, the ordinary simultaneous case, and the original duplicate check. It waits for the writer's acquire intent before holding the lock for 650 ms. All existing journal assertions passed in the rebuilt isolated candidate for legacy and modern facade, plugin generation and direct server. The first local integration attempt used a previously assembled package which failed its runtime identity check. Rebuilding the candidate from this exact source and assembling the npm packages resolved the fixture mismatch.

The owned-lock suite passed. All 11 Core event tests and 12 Doctor tests passed. Doctor for this selected Run returned pass with no findings. The updated package inventory measured 466 files and 4,977,777 bytes, a 30-byte increase. The generated compatibility suite and subsequent freshness check both passed all 56 scenarios. The staged diff passes git diff --check.

## Risks and required next step
A producer can still time out under sustained contention. Either lock has a finite acquisition budget and observer failure cannot approve a gate. The original hosted log did not identify a Windows syscall. Push the reviewed commit to PR #89 and inspect the affected Windows job and the result of the entire workflow before reporting CI success.