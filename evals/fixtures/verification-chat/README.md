# Claude Code · isolated verification chat test

Use Node.js 22 or later and an authenticated Claude Code session with the native
Agent tool. From a clean checkout of the PR head, run these commands in Bash or Zsh.

```sh
git rev-parse HEAD
claude --version
lab=$(node evals/fixtures/verification-chat/prepare.mjs) && cd "$lab" && claude
```

In PowerShell, use `$lab = node evals/fixtures/verification-chat/prepare.mjs`,
then `Set-Location $lab` and `claude` after successful preparation.

Start a fresh session in that directory. Ask Claude to **run the isolated
review described in BRIEF.md in English**. Do not supply earlier test results
or the PR discussion. No npm installation, plugin update or repository write is
needed. The script copies the current checkout's guidance and synthetic inputs
to a new temporary directory. The scripts overwrite the state file passed as
their first argument, so use only a disposable copy.

Record the commit, Claude Code version, order of native worker events, short
coordinator messages as shown and the resulting `CODE_REVIEW.md`. Indicate
whether the first visible worker event was completion. Keep tool activity
separate from chat messages. Omit private context and raw transcripts.
This tests supplied candidate guidance, not installed plugin discovery.
