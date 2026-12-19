import { resolveRepositoryContextByMarker } from "#agdf-core/repository-context-reader.js";
import { spawnSync } from "node:child_process";
import { existsSync, realpathSync, statSync } from "node:fs";
import { dirname, isAbsolute, relative, sep } from "node:path";

function isInside(root, candidate) {
  const path = relative(root, candidate);
  return path === "" || (path !== ".." && !path.startsWith(`..${sep}`) && !isAbsolute(path));
}

function nativeRealpath(path) {
  try {
    return realpathSync.native(path);
  } catch {
    return path;
  }
}

// Git reports the root with long names, while realpathSync keeps Windows 8.3 short names such as
// C:\Users\RUNNER~1. Map the reported root onto the working directory's own spelling.
function rootInWorkingDirectorySpelling(reportedRoot, workingDirectory) {
  if (isInside(reportedRoot, workingDirectory)) return reportedRoot;
  const target = nativeRealpath(reportedRoot);
  for (let current = workingDirectory; ; current = dirname(current)) {
    if (nativeRealpath(current) === target) return current;
    if (dirname(current) === current) return "";
  }
}

export function resolveRepositoryContext(workingDirectory, dependencies = {}) {
  const runGit = dependencies.runGit ?? spawnSync;
  const rawPath = String(workingDirectory ?? "").trim();
  if (!rawPath || !isAbsolute(rawPath) || !existsSync(rawPath)) {
    return Object.freeze({
      context_state: "repo_less",
      working_directory: rawPath || "unavailable",
      repository_root: "",
      reason_code: "working_directory_unavailable",
      authorizes: false,
    });
  }
  let canonicalWorkingDirectory;
  try {
    canonicalWorkingDirectory = realpathSync(rawPath);
    if (!statSync(canonicalWorkingDirectory).isDirectory()) throw new Error("not_directory");
  } catch {
    return Object.freeze({
      context_state: "repo_less",
      working_directory: rawPath,
      repository_root: "",
      reason_code: "working_directory_unavailable",
      authorizes: false,
    });
  }
  const boundary = resolveRepositoryContextByMarker(canonicalWorkingDirectory);
  if (!boundary.repository_root) return boundary;
  const child = runGit("git", ["-C", canonicalWorkingDirectory, "rev-parse", "--show-toplevel"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    timeout: 5000,
  });
  if (child.status !== 0) {
    return Object.freeze({
      context_state: "repo_less",
      working_directory: canonicalWorkingDirectory,
      repository_root: "",
      reason_code: "not_in_git_worktree",
      authorizes: false,
    });
  }
  try {
    const repositoryRoot = rootInWorkingDirectorySpelling(realpathSync(String(child.stdout ?? "").trim()), canonicalWorkingDirectory);
    if (!repositoryRoot || nativeRealpath(repositoryRoot) !== nativeRealpath(boundary.repository_root)) throw new Error("root_mismatch");
    return Object.freeze({
      context_state: "repository_bound",
      working_directory: canonicalWorkingDirectory,
      repository_root: repositoryRoot,
      reason_code: "verified_git_worktree",
      authorizes: false,
    });
  } catch {
    return Object.freeze({
      context_state: "repo_less",
      working_directory: canonicalWorkingDirectory,
      repository_root: "",
      reason_code: "repository_root_unavailable",
      authorizes: false,
    });
  }
}
