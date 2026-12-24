import { existsSync, lstatSync, readFileSync, realpathSync, statSync } from "node:fs";
import { dirname, isAbsolute, parse, relative, resolve, sep } from "node:path";

function isInside(root, candidate) {
  const path = relative(root, candidate);
  return path === "" || (path !== ".." && !path.startsWith(`..${sep}`) && !isAbsolute(path));
}

// An existing but invalid marker is a boundary too. Only the initial ENOENT
// permits a parent walk. Read a single bounded record without trimming refs.
function record(path, before) {
  if (!before.isFile() || before.size > 65536n) throw Error("invalid Git record");
  const bytes = readFileSync(path);
  const after = lstatSync(path, { bigint: true });
  if (!after.isFile() || before.dev !== after.dev || before.ino !== after.ino ||
      before.mtimeNs !== after.mtimeNs || BigInt(bytes.length) !== before.size) throw Error("changed Git record");
  const value = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes).replace(/\r?\n$/u, "");
  if (!value || /[\0\r\n]/u.test(value)) throw Error("invalid Git record");
  return value;
}

// Git's reftable backend keeps this compatibility stub in HEAD and stores the
// real refs below `reftable/` of the same admin directory (main or worktree).
const REFTABLE_HEAD = "ref: refs/heads/.invalid";

function validHead(value, admin) {
  if (value === REFTABLE_HEAD)
    return lstatSync(resolve(admin, "reftable"), { throwIfNoEntry: false })?.isDirectory() === true;
  if (/^[a-f0-9]{40}(?:[a-f0-9]{24})?$/iu.test(value)) return true;
  if (!value.startsWith("ref: refs/")) return false;
  const ref = value.slice(5);
  return !/[\x00-\x20\x7f~^:?*[\x5c]/u.test(ref) && !ref.includes("..") &&
    !ref.includes("@{") && !ref.endsWith(".") &&
    ref.split("/").every(part => part && !part.startsWith(".") && !part.endsWith(".lock"));
}

function repositoryMarker(directory) {
  const marker = resolve(directory, ".git");
  const stat = path => lstatSync(path, { bigint: true });
  let before;
  try { before = stat(marker); }
  catch (error) { return error.code === "ENOENT" ? "absent" : "indeterminate"; }
  try {
    let admin = marker;
    if (before.isFile()) {
      const match = /^gitdir: (.+)$/u.exec(record(marker, before));
      if (!match) return "indeterminate";
      admin = resolve(directory, match[1]);
    }
    const original = stat(admin);
    if (!original.isDirectory()) return "indeterminate";
    const common = resolve(admin, "commondir");
    const commonFile = lstatSync(common, { bigint: true, throwIfNoEntry: false });
    if (commonFile) {
      const shared = resolve(admin, record(common, commonFile));
      if (!stat(shared).isDirectory() || !stat(resolve(shared, "objects")).isDirectory() ||
          !stat(resolve(shared, "refs")).isDirectory()) return "indeterminate";
    }
    const head = resolve(admin, "HEAD");
    if (!validHead(record(head, stat(head)), admin)) return "indeterminate";
    const after = stat(marker), current = stat(admin);
    if (after.dev !== before.dev || after.ino !== before.ino || original.dev !== current.dev ||
        original.ino !== current.ino) return "indeterminate";
    return "verified";
  } catch { return "indeterminate"; }
}

export function resolveRepositoryContextByMarker(workingDirectory) {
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

  const filesystemRoot = parse(canonicalWorkingDirectory).root;
  let candidate = canonicalWorkingDirectory;
  while (true) {
    const marker = repositoryMarker(candidate);
    if (marker === "indeterminate") break;
    if (marker === "verified") {
      const repositoryRoot = realpathSync(candidate);
      if (isInside(repositoryRoot, canonicalWorkingDirectory)) {
        return Object.freeze({
          context_state: "repository_bound",
          working_directory: canonicalWorkingDirectory,
          repository_root: repositoryRoot,
          reason_code: "verified_git_marker",
          authorizes: false,
        });
      }
      break;
    }
    if (candidate === filesystemRoot) break;
    const parent = dirname(candidate);
    if (parent === candidate) break;
    candidate = parent;
  }
  return Object.freeze({
    context_state: "repo_less",
    working_directory: canonicalWorkingDirectory,
    repository_root: "",
    reason_code: "not_in_git_worktree",
    authorizes: false,
  });
}
