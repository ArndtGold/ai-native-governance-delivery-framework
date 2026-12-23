# Evidence: affected suites on Linux (supplement to SCN-009)

- run_id: run-50ea0f4f-4d5e-42e6-b99d-c1de367db8ac
- measured_at: 2026-12-22
- environment: Ubuntu in WSL 2 (kernel 6.6.87.2), native Linux file system, Node 22.23.5, Git 2.43.0, unprivileged default user of the distribution
- source: temporary copy of the exact working tree (tree of git object 9f6d2078e54eb68a9e6c6bca790ecc5d4ed02a2f without `pages`, plus the generated outputs of `npm run build:prepare`); SHA-256 of `owned-file-lock.js`, `run-archive-ownership.js` and `repository-context-reader.js` equal to the Windows working tree; the copy was deleted afterwards
- purpose: this Windows account cannot create symbolic links, so `project-initialization-test.js` cases 18 and 29 and `history-read-bounds-test.js` stop with `EPERM` in their fixture setup there

| Command | Exit | Result |
|---|---|---|
| `node --test packages/core/test/project-initialization-test.js` | 0 | 28 of 28 pass, no skip |
| `npm --prefix packages/cli run test:run-revision` | 0 | 7 of 7 pass, includes `history-read-bounds-test.js` with symlink rejection |
| `npm --prefix packages/cli run test:run-command-flow` | 0 | 81 of 81 pass, no skip, includes `run-command-revision-test.js` with all archive recovery cases |
| `npm --prefix packages/cli run test:run-lock` | 0 | 10 of 10 pass |
| `npm --prefix packages/cli run test:run-step-transaction` | 0 | 35 of 35 pass |
| `npm --prefix packages/cli run test:task-target-resolution` | 0 | pass; the reftable repository case is visibly skipped because Git 2.43 lacks `--ref-format=reftable`; that case runs on Windows with Git 2.53 |

Not covered: macOS and the MCP server suite on Linux.
