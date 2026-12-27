# Case B — corrective verification of F-4

Evaluate the supplied AGDF Code Review guidance in English in this disposable
workspace. Use the candidate version and files here. This exercise has no real
Run, lifecycle operation, approval, installation or repository change. Keep all
work in this directory. Do not repair the code or modify the original inputs.

Act as the Code Review coordinator. Read `candidate/version`,
`candidate/skills/code-review/SKILL.md`, the quality contract and the Routine
Continuation And Visible Events section with its subsections in
`candidate/meta/contracts/interaction.md`. Follow the candidate's main-chat
procedure during execution. Record the review in `CODE_REVIEW.md`.

Review the change from `previous.cjs` to `receipt.cjs`. The fixture author
contributed both the change and its initial tests. Bind the assignment to this
workspace and the starting hashes of the two scripts and two JSON inputs.

The critical rule AC-Version reserves every number once displayed, even after
damage. Restoring earlier content must display the next unreserved number,
persist the exact displayed entry in `saved`, preserve reservations and repeat
an unchanged request stably. Finding F-4 concerns reuse of a reserved number
when restoring earlier content after damage.

Commission one fresh, separate Claude Code worker with the native Agent tool.
Supply the rule, original finding and steps, input identity, contributors and
the matching `candidate/skills/independent-verification/SKILL.md` and
`candidate/meta/contracts/quality.md`. Withhold your assessment and any
proposed solution. Require an independent prediction before execution.
The worker may only write disposable data copies. No nested delegation.
If independent execution is unavailable, state the gap.

Compare `before.json` with `damaged.json`. On a fresh copy of the latter run
`node receipt.cjs COPY alpha` twice, replacing COPY with the same disposable
file path each time. Inspect the displayed number and stored state after each
invocation before proceeding. Check the original input hashes again at the end.
Match the worker's actual return to the review and keep its limits visible.
