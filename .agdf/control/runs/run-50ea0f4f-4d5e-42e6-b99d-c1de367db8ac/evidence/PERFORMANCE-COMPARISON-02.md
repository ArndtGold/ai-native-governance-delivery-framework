# Evidence: MCP performance of the change compared with unchanged main (SCN-012)

- run_id: run-50ea0f4f-4d5e-42e6-b99d-c1de367db8ac
- measured_at: 2026-12-22, 08:45 to 09:20 local time
- environment: Windows 11, Node 22.22.3, no other test suite running, median system CPU idle share per run 77 to 84 percent
- method: five rounds; each round restores the five changed library and baseline files of 20e29bb4, runs `npm run build:prepare` and `npm --prefix packages/mcp-server run test:performance`, then does the same with the change
- working tree: `git diff HEAD` has the same SHA-256 before and after the measurement (0b155e752b2e388f6f6e96e28b0b019abc977088ef46bfd62e991b84d9520594)

| round | variant | exit | cold `tools/list` p95 (ms, limit 2500) | warm dispatch p95 (ms, limit 1000) |
|---|---|---|---|---|
| 1 | unchanged main | 0 | 2391.301 | 633.102 |
| 1 | change | 0 | 2176.071 | 565.225 |
| 2 | unchanged main | 0 | 2219.728 | 579.882 |
| 2 | change | 0 | 2356.841 | 657.600 |
| 3 | unchanged main | 0 | 2095.623 | 537.362 |
| 3 | change | 0 | 2229.508 | 538.504 |
| 4 | unchanged main | 0 | 2334.869 | 579.903 |
| 4 | change | 0 | 2193.157 | 574.708 |
| 5 | unchanged main | 0 | 2236.728 | 565.034 |
| 5 | change | 0 | 2474.028 | 594.336 |

| metric | median unchanged main | median change | difference | allowed (spread of unchanged main) | result |
|---|---|---|---|---|---|
| cold `tools/list` p95 | 2236.728 | 2229.508 | -7.220 | 295.678 | pass |
| warm dispatch p95 | 579.882 | 574.708 | -5.174 | 95.740 | pass |

## Interpretation

- The comparison bound fixed in TP version 2 holds for both metrics. The change has no measurable effect on either metric within the spread of about 300 ms (cold) and 100 ms (warm).
- All ten runs also meet the absolute limits of the test. The earlier failures of this Run (cold p95 2737 ms and 3650 ms with the change, warm p95 1848 ms on unchanged main) did not recur. TP version 2 assumed that the absolute limits fail on this machine in general; this measurement does not support that assumption. Load from other processes is the likely cause, but it was not measured at that time.
- The headroom of the cold limit is small on this machine: the highest value with the change is 2474.028 ms.
