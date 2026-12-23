import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs, { closeSync, ftruncateSync, mkdirSync, mkdtempSync, openSync, readFileSync, realpathSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { tmpdir } from "node:os";
import { join, relative as relativePath, sep } from "node:path";
import { resolveTaskTarget } from "../lib/task-target-resolution.js";
import { resolveRepositoryContextByMarker } from "../lib/repository-context-reader.js";
import { resolveRepositoryContext } from "../../cli/lib/repository-context.js";
import { runValidatorCli } from "../../cli/lib/runtime/validator-application.js";

function checkBoundary(dir, expectedRoot) {
  const reported = execFileSync("git", ["-C", dir, "rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
  // Git may expand a Windows 8.3 alias. Verify identity against the fixture,
  // then require every adapter to retain the working directory's spelling.
  assert.equal(realpathSync.native(reported), realpathSync.native(expectedRoot));
  const expected = realpathSync(expectedRoot);
  for (const inspect of [resolveRepositoryContextByMarker, resolveRepositoryContext]) {
    const context = inspect(dir);
    assert.equal(context.context_state, "repository_bound");
    assert.equal(context.repository_root, expected);
  }
  for (const targetSource of ["explicit_target", "continued_target"])
    assert.equal(resolveTaskTarget({ workingDirectory: dir, primaryTarget: dir, targetSource }).governance_target, expected);
  assert.equal(resolveTaskTarget({ workingDirectory: dir, primaryTarget: expectedRoot, targetSource: "current_repository" }).governance_target, expected);
}

const root = mkdtempSync(join(tmpdir(), "agdf-target-check-"));
const repo = join(root, "repo");
const chat = join(root, "chat");
const file = join(repo, "src", "feature.js");
mkdirSync(join(repo, "src"), { recursive: true });
mkdirSync(chat, { recursive: true });
writeFileSync(file, "export const feature = true;\n");
execFileSync("git", ["init", "-q", repo]);

try {
  const nested = join(repo, "inner"), child = join(nested, "child");
  mkdirSync(child, { recursive: true });
  const git = (...args) => execFileSync("git", ["-C", nested, ...args], { encoding: "utf8" }).trim();
  git("init", "-q");
  const parentHead = readFileSync(join(repo, ".git", "HEAD"));
  const head = join(nested, ".git", "HEAD");
  for (const branch of ["feature/prüfung", "release/v1+build", "main"]) {
    git("symbolic-ref", "HEAD", "refs/heads/" + branch);
    checkBoundary(child, nested);
  }
  git("-c", "user.name=Fixture", "-c", "user.email=fixture@example.invalid", "commit", "-qm", "root", "--allow-empty", "--no-gpg-sign");
  git("checkout", "-q", "--detach");
  checkBoundary(child, nested);
  const linked = join(repo, "linked");
  git("worktree", "add", "-q", "--detach", linked);
  checkBoundary(linked, linked);
  const marker = join(linked, ".git");
  const pointer = readFileSync(marker, "utf8").slice(8).trim();
  function setWorktreePointer(path) {
    // Git hides this file on Windows. Open the existing marker without
    // CREATE_ALWAYS, which cannot overwrite a hidden file.
    const fd = openSync(marker, "r+");
    try {
      ftruncateSync(fd, 0);
      writeFileSync(fd, "gitdir: " + path + "\n");
    } finally { closeSync(fd); }
  }
  const relativeGitDir = relativePath(realpathSync.native(linked), realpathSync.native(pointer)).split(sep).join("/");
  setWorktreePointer(relativeGitDir);
  checkBoundary(linked, linked);
  assert.equal(resolveRepositoryContext(child, { runGit: () => ({ status: 0, stdout: repo }) }).repository_root, "");
  // A denied or changing inner marker must never fall back to the outer
  // project. Inject a single read fault so this case works even as root.
  const realHead = realpathSync(head);
  for (const fault of ["denied", "changed"]) {
    const read = fs.readFileSync;
    let hits = 0;
    try {
      fs.readFileSync = (path, ...args) => {
        if (path !== realHead) return read(path, ...args);
        hits++;
        if (fault === "denied") throw Object.assign(Error("denied"), { code: "EACCES" });
        const bytes = read(path, ...args);
        writeFileSync(path + ".new", bytes);
        renameSync(path + ".new", path);
        return bytes;
      };
      syncBuiltinESMExports();
      for (const inspect of [resolveRepositoryContextByMarker, resolveRepositoryContext])
        assert.equal(inspect(child).repository_root, "", fault);
      assert.equal(hits, 2);
    } finally { fs.readFileSync = read; syncBuiltinESMExports(); }
  }
  // `.invalid` is the reftable HEAD stub; without a reftable/ directory it stays an invalid ref.
  for (const invalid of ["x..y", "x.lock", ".hidden", ".invalid", "a//b", "a\tb", "x@{y", "a\nb", "bad.", "a~1", "x "]) {
    assert.throws(() => git("check-ref-format", "refs/heads/" + invalid));
    writeFileSync(head, "ref: refs/heads/" + invalid + "\n");
    for (const inspect of [resolveRepositoryContextByMarker, resolveRepositoryContext])
      assert.equal(inspect(child).repository_root, "", invalid);
  }
  // Git's reftable backend keeps a fixed stub in HEAD and creates reftable/ in
  // the main and in every worktree admin directory.
  const reftableRepo = join(root, "reftable");
  let reftable = true;
  try { execFileSync("git", ["init", "-q", "--ref-format=reftable", reftableRepo], { stdio: "pipe" }); }
  catch (error) {
    reftable = false;
    console.log("SKIP reftable repository detection: installed Git lacks --ref-format=reftable: " + String(error.stderr ?? error.message).trim());
  }
  if (reftable) {
    const reftableGit = (...args) => execFileSync("git", ["-C", reftableRepo, ...args], { encoding: "utf8" }).trim();
    assert.equal(readFileSync(join(reftableRepo, ".git", "HEAD"), "utf8").trim(), "ref: refs/heads/.invalid");
    mkdirSync(join(reftableRepo, "src"));
    checkBoundary(join(reftableRepo, "src"), reftableRepo);
    reftableGit("-c", "user.name=Fixture", "-c", "user.email=fixture@example.invalid", "commit", "-qm", "root", "--allow-empty", "--no-gpg-sign");
    const reftableLinked = join(root, "reftable-linked");
    reftableGit("worktree", "add", "-q", reftableLinked);
    assert.equal(readFileSync(join(readFileSync(join(reftableLinked, ".git"), "utf8").slice(8).trim(), "HEAD"), "utf8").trim(),
      "ref: refs/heads/.invalid");
    checkBoundary(reftableLinked, reftableLinked);
  }
  rmSync(head);
  assert.equal(resolveRepositoryContextByMarker(child).repository_root, "");
  if (process.platform !== "win32") {
    symlinkSync(join(repo, ".git", "HEAD"), head);
    assert.equal(resolveRepositoryContextByMarker(child).repository_root, "");
    assert.equal(resolveRepositoryContext(child).repository_root, "");
  }
  setWorktreePointer("missing");
  assert.equal(resolveRepositoryContextByMarker(linked).repository_root, "");
  assert.deepEqual(readFileSync(join(repo, ".git", "HEAD")), parentHead);
  assert.equal(resolveRepositoryContext("relative").context_state, "repo_less");
  assert.equal(resolveRepositoryContext(chat).reason_code, "not_in_git_worktree");
  const repositoryContext = resolveRepositoryContext(join(repo, "src"));
  assert.equal(repositoryContext.context_state, "repository_bound");
  assert.equal(repositoryContext.repository_root, realpathSync(repo));

  const base = { workingDirectory: chat };
  const noTarget = resolveTaskTarget(base);
  assert.equal(noTarget.reason_code, "no_reliable_target");
  assert.equal(noTarget.governance_target, "");
  assert.equal(noTarget.working_directory, realpathSync(chat));

  const invalidTargetSource = resolveTaskTarget({
    ...base,
    targetSource: "user",
    primaryTarget: repo,
  });
  assert.equal(invalidTargetSource.reason_code, "target_source_invalid");
  assert.deepEqual(invalidTargetSource.input_error, {
    field: "target_source",
    allowed_values: ["explicit_target", "continued_target", "current_repository"],
  });
  assert.equal(JSON.stringify(invalidTargetSource).includes("\"user\""), false);

  const missingContext = resolveTaskTarget({
    workingDirectory: join(root, "missing-context"),
    targetSource: "explicit_target",
    primaryTarget: repo,
  });
  assert.equal(missingContext.reason_code, "working_directory_invalid");
  assert.equal(missingContext.target_source, "explicit_target");

  const multiple = resolveTaskTarget({
    ...base,
    targetSource: "explicit_target",
    candidates: [repo, file],
  });
  assert.equal(multiple.reason_code, "multiple_plausible_targets");
  assert.equal(multiple.primary_target, "");

  const unavailable = resolveTaskTarget({ ...base, targetSource: "explicit_target", primaryTarget: join(root, "missing") });
  assert.equal(unavailable.reason_code, "target_unavailable");
  assert.equal(unavailable.target_source, "explicit_target");

  const relative = resolveTaskTarget({ ...base, targetSource: "explicit_target", primaryTarget: "repo" });
  assert.equal(relative.reason_code, "target_path_relative");

  const nonRepository = resolveTaskTarget({ ...base, targetSource: "explicit_target", primaryTarget: chat });
  assert.equal(nonRepository.reason_code, "target_not_in_repository");

  const explicit = resolveTaskTarget({
    ...base,
    targetSource: "explicit_target",
    primaryTarget: file,
    evidenceSources: ["user request"],
    targetChanged: true,
  });
  assert.equal(explicit.resolution_state, "resolved");
  assert.equal(explicit.reason_code, "explicit_target");
  assert.equal(explicit.primary_target, realpathSync(file));
  assert.equal(explicit.governance_target, realpathSync(repo));
  assert.equal(explicit.target_source, "explicit_target");
  assert.equal(explicit.target_changed, true);
  assert.equal(explicit.authorizes, false);

  const continued = resolveTaskTarget({ ...base, targetSource: "continued_target", primaryTarget: repo });
  assert.equal(continued.reason_code, "continued_target");

  const staleContinued = resolveTaskTarget({ ...base, targetSource: "continued_target", primaryTarget: repo, targetChanged: true });
  assert.equal(staleContinued.reason_code, "continued_target_changed");
  assert.equal(staleContinued.resolution_state, "unresolved");

  const current = resolveTaskTarget({ workingDirectory: join(repo, "src"), targetSource: "current_repository", primaryTarget: repo });
  assert.equal(current.reason_code, "explicit_target");
  assert.equal(current.target_source, "current_repository");

  const repoLessCurrent = resolveTaskTarget({ ...base, targetSource: "current_repository", primaryTarget: repo });
  assert.equal(repoLessCurrent.reason_code, "current_repository_context_mismatch");
  assert.equal(repoLessCurrent.resolution_state, "unresolved");

  const currentFile = resolveTaskTarget({ ...base, targetSource: "current_repository", primaryTarget: file });
  assert.equal(currentFile.reason_code, "current_repository_root_required");

  const output = [];
  const exitCode = await runValidatorCli([
    "target-check", "--json", "--target-source", "explicit_target", "--primary-target", repo,
    "--working-directory", chat,
  ], { io: { log(value) { output.push(value); }, error(value) { output.push(value); } } });
  assert.equal(exitCode, 0);
  const targetCheckOutput = JSON.parse(output[0]);
  assert.equal(targetCheckOutput.governance_target, realpathSync(repo));
  assert.equal(targetCheckOutput.task_target_orientation.semantic_block, "task_target_orientation");

  const unresolvedOutput = [];
  const unresolvedExit = await runValidatorCli(["target-check", "--json", "--working-directory", chat], {
    io: { log(value) { unresolvedOutput.push(value); }, error(value) { unresolvedOutput.push(value); } },
  });
  assert.equal(unresolvedExit, 2);
  assert.equal(JSON.parse(unresolvedOutput[0]).reason_code, "no_reliable_target");

  const germanOutput = [];
  await runValidatorCli(["target-check", "--json", "--language", "de", "--working-directory", chat], {
    io: { log(value) { germanOutput.push(value); }, error(value) { germanOutput.push(value); } },
  });
  const germanPresentation = JSON.parse(germanOutput[0]).task_target_orientation.markdown;
  assert.match(germanPresentation, /Ein exaktes Ziel mit vollständigem Pfad, Git-URL oder vorhandener Run-ID benennen\./);
  assert.doesNotMatch(germanPresentation, /Name exactly one/);

  const invalidSourceOutput = [];
  const invalidSourceExit = await runValidatorCli([
    "target-check", "--json", "--language", "de", "--working-directory", chat,
    "--target-source", "user", "--primary-target", repo,
  ], { io: { log(value) { invalidSourceOutput.push(value); }, error(value) { invalidSourceOutput.push(value); } } });
  assert.equal(invalidSourceExit, 2);
  const invalidSourceReport = JSON.parse(invalidSourceOutput[0]);
  assert.equal(invalidSourceReport.reason_code, "target_source_invalid");
  assert.deepEqual(invalidSourceReport.input_error.allowed_values, ["explicit_target", "continued_target", "current_repository"]);
  assert.match(invalidSourceReport.task_target_orientation.markdown, /Ungültige Zielquelle/);
  assert.match(invalidSourceReport.task_target_orientation.markdown, /explicit_target, continued_target, current_repository/);
  assert.match(invalidSourceReport.task_target_orientation.markdown, /Einen erlaubten target_source-Wert und den vollständigen Pfad, die Git-URL oder Run-ID angeben\./);
  assert.doesNotMatch(invalidSourceReport.task_target_orientation.markdown, /Kein belastbares Arbeitsziel/);
} finally {
  rmSync(root, { recursive: true, force: true });
}

// Windows keeps 8.3 short names (for example C:\Users\RUNNER~1) in realpathSync, while git reports
// the long root; the working directory must still resolve as repository-bound.
if (process.platform === "win32") {
  const longRoot = mkdtempSync(join(tmpdir(), "agdf-short-name-repository-"));
  try {
    const longRepo = join(longRoot, "repository-with-long-name");
    mkdirSync(join(longRepo, "src"), { recursive: true });
    execFileSync("git", ["init", "-q", longRepo]);
    const shortRepo = execFileSync("cmd.exe", ["/d", "/s", "/c", `for %I in ("${longRepo}") do @echo %~sI`], { encoding: "utf8", windowsVerbatimArguments: true }).trim();
    if (shortRepo.toLowerCase() === longRepo.toLowerCase()) {
      console.log("[task-target-resolution-test] SKIPPED short-name assertions: 8.3 names are disabled on this volume");
    } else {
      assert.equal(realpathSync.native(shortRepo), realpathSync.native(longRepo));
      checkBoundary(join(shortRepo, "src"), shortRepo);
      checkBoundary(join(longRepo, "src"), longRepo);
    }
  } finally {
    rmSync(longRoot, { recursive: true, force: true });
  }
}

console.log("task target resolution tests passed");
