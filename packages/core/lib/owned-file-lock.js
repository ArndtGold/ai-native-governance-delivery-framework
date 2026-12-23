import { createHash, randomUUID } from "node:crypto";
import { hostname } from "node:os";
import { channel } from "node:diagnostics_channel";
import { closeSync, fchmodSync, fstatSync, fsyncSync, existsSync, lstatSync, linkSync, openSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { renameSyncWithRetry } from "./fs-swap.js";

// Shared durable file primitives. Run semantics remain in control-state/run-state-writer.js.
export function fsyncDirectory(path) {
  if (process.platform === "win32") return;
  const descriptor = openSync(path, "r");
  try {
    fsyncSync(descriptor);
  } finally {
    closeSync(descriptor);
  }
}

// Keep identities lossless on filesystems where file IDs exceed Number.MAX_SAFE_INTEGER.
export function fileIdentity(stat) {
  if (typeof stat.ino !== "bigint" || stat.ino <= 0n || typeof stat.dev !== "bigint")
    throw Error("AGDF_FILE_IDENTITY_UNAVAILABLE");
  return String(stat.dev) + ":" + String(stat.ino);
}

const statPath = path => lstatSync(path, { bigint: true, throwIfNoEntry: false });
const regularId = stat => stat?.isFile() ? fileIdentity(stat) : null;

// `identity` exists for tests that emulate filesystems without inode numbers.
export function atomicWrite(path, content, { checkpoint = () => {}, temporaryPath, witness, renameAdapters, identity = fileIdentity } = {}) {
  const parent = dirname(path);
  const folder = statPath(parent), destination = statPath(path);
  const temp = temporaryPath ?? path + ".tmp-" + process.pid + "-" + randomUUID();
  if (!folder?.isDirectory() || (destination && !destination.isFile()) ||
      typeof temp !== "string" || temp === path || dirname(temp) !== parent)
    throw Error("AGDF_RUN_PATH_INVALID");

  const idOf = stat => stat?.isFile() ? identity(stat) : null;
  const parentId = identity(folder), oldId = idOf(destination);
  let descriptor, created, witnessed = false, published = false, failure;
  const stillOwned = () => {
    const current = statPath(parent);
    return created && current?.isDirectory() && identity(current) === parentId &&
      idOf(statPath(temp)) === created;
  };
  function verify() {
    const current = statPath(path);
    if (!stillOwned() || Boolean(current) !== Boolean(destination) || idOf(current) !== oldId)
      throw Error("AGDF_RUN_PATH_INVALID");
  }
  try {
    descriptor = openSync(temp, "wx", 0o600);
    created = idOf(fstatSync(descriptor, { bigint: true }));
    verify();
    if (witness) {
      // A stage-local link follows the exact inode across rename and process exit.
      // The two checkpoints mark the windows that archive recovery must recognize.
      checkpoint("witness_pending");
      linkSync(temp, witness.path);
      if (idOf(statPath(witness.path)) !== created) throw Error("AGDF_RUN_PATH_INVALID");
      fsyncDirectory(dirname(witness.path));
      // From here the temporary file stays paired with its witness, even if recording
      // fails, so recovery always sees one consistent entry.
      witnessed = true;
      checkpoint("witness_linked");
      witness.record(created);
    }
    checkpoint("temp_opened");
    verify();
    writeFileSync(descriptor, content, "utf8");
    checkpoint("temp_written");
    verify();
    if (destination && process.platform !== "win32") fchmodSync(descriptor, Number(destination.mode & 0o777n));
    fsyncSync(descriptor);
    checkpoint("after_file_sync");
    checkpoint("before_rename");
    // Node's shared-delete handle pins the file through the last retry.
    renameSyncWithRetry(temp, path, { ...renameAdapters, beforeAttempt: verify });
    published = true;
    checkpoint("after_rename");
    fsyncDirectory(parent);
    checkpoint("after_directory_sync");
  } catch (error) {
    failure = error;
    if (!published && !witnessed && descriptor !== undefined && (created || created === undefined)) {
      // Without an identity only the exclusive creation of this path proves it is ours.
      try { if (created === undefined || stillOwned()) unlinkSync(temp); }
      catch (cleanup) { if (cleanup.code !== "ENOENT" && error instanceof Error && Object.isExtensible(error)) error.cleanup_error = cleanup; }
    }
    throw error;
  } finally {
    if (descriptor !== undefined) {
      try { closeSync(descriptor); }
      catch (cleanup) {
        if (!failure) throw cleanup;
        if (failure instanceof Error && Object.isExtensible(failure)) failure.close_error = cleanup;
      }
    }
  }
}

function lockError(path) {
  const error = new Error("AGDF_RUN_WRITE_LOCKED");
  error.lock_path = path;
  // A simultaneous reclaim inspection can hold the short guard while the real
  // publication owner is live. Classify only a stable, regular, bounded owner
  // record; this does not reclaim, remove or authorize a wait for an unknown lock.
  try {
    const before = lstatSync(path);
    if (before.isFile() && !before.isSymbolicLink() && before.size <= 4096) {
      const bytes = readFileSync(path, 'utf8'), owner = JSON.parse(bytes), after = lstatSync(path);
      if (before.dev === after.dev && before.ino === after.ino && !after.isSymbolicLink()
        && readFileSync(path, 'utf8') === bytes && ownerState(owner) === 'live') error.lock_owner_status = 'live';
    }
  } catch {}
  return error;
}

const LOCK_TOKEN = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu;

function validOwnerRecord(owner) {
  return Boolean(owner) && Object.keys(owner).sort().join(',') === 'pid,schema_version,started_at,token'
    && owner.schema_version === 1 && typeof owner.started_at === 'string'
    && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/u.test(owner.started_at)
    && Number.isFinite(Date.parse(owner.started_at)) && new Date(owner.started_at).toISOString() === owner.started_at
    && Number.isSafeInteger(owner.pid) && owner.pid > 0
    && typeof owner.token === "string" && LOCK_TOKEN.test(owner.token);
}

function ownerState(owner) {
  if (!validOwnerRecord(owner)) return "unknown";
  try {
    process.kill(owner.pid, 0);
    return "live";
  } catch (error) {
    return error?.code === "ESRCH" ? "gone" : "unknown";
  }
}

// A reclaim guard and each contender for a dead generation are immutable
// records. No counter, mtime or timeout is evidence of owner death.
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const ownerRecord = () => ({ schema_version: 1, pid: process.pid, token: randomUUID(), started_at: new Date().toISOString() });
const claimPath = (main, token) => join(dirname(main), '.agdf-c-' + token);
const guardStage = (main, token) => join(dirname(main), '.agdf-i-' + token);
const guardPath = (main, guard) => guard.role === 'primary' ? main + '.reclaim' : claimPath(main, guard.victim.token);
const sameVictim = (a, b) => a.token === b.token && a.identity === b.identity && a.digest === b.digest;
const unknown = main => Object.assign(lockError(main), { lock_owner_status: 'unknown' });
const readIfPresent = path => {
  try { return readFileSync(path, 'utf8'); }
  catch (error) { if (error?.code === 'ENOENT') return null; throw error; }
};
// Guards and locks are released or replaced concurrently. A file that disappears
// is absent; one that keeps changing is ordinary contention, never ownership proof.
function readLock(path) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const stat = statPath(path);
    if (!stat) return null;
    if (!stat.isFile() || stat.size > 4096n) throw unknown(path);
    const bytes = readIfPresent(path);
    if (bytes === null) return null;
    const identity = fileIdentity(stat);
    const again = statPath(path);
    if (!again) return null;
    if (regularId(again) !== identity) continue;
    const second = readIfPresent(path);
    if (second === null) return null;
    if (second !== bytes) continue;
    let value;
    try { value = JSON.parse(bytes); } catch { throw unknown(path); }
    return { path, bytes, identity, value };
  }
  throw lockError(path);
}
function victimOf(entry) {
  return { token: entry.owner.token, identity: entry.identity, digest: hash(entry.bytes) };
}
function mainLock(path) {
  const entry = readLock(path);
  if (!entry) return null;
  if (!validOwnerRecord(entry.value)) throw unknown(path);
  return { ...entry, owner: entry.value };
}
function validVictim(victim) {
  return typeof victim?.token === 'string' && LOCK_TOKEN.test(victim.token) &&
    /^[0-9]+:[1-9][0-9]*$/u.test(victim.identity) && /^[a-f0-9]{64}$/u.test(victim.digest);
}
function parseInspector(entry, main, path, staged) {
  const g = entry.value;
  if (!validOwnerRecord(g?.owner) || !validVictim(g.victim) || !['primary', 'claim'].includes(g.role) ||
      g.version !== 1 || g.owner.token === g.victim.token || g.host !== hostname() ||
      g.resource !== basename(main) || g.identity !== entry.identity ||
      path !== (staged ? guardStage(main, g.owner.token) : guardPath(main, g))) return null;
  return { ...entry, owner: g.owner };
}

// Inventory callers supply their own captured read view. Only the exact
// resource, directory and validated transient generation may be omitted.
export function isLockTransient(name, stats, text, resourcePattern) {
  if (!stats.isFile() || stats.isSymbolicLink() || stats.size > 4096 || typeof text !== 'string') return false;
  try {
    const value = JSON.parse(text);
    if (validOwnerRecord(value)) {
      const suffix = '.' + value.token + '.pending';
      return resourcePattern.test(name) || name.endsWith(suffix) && resourcePattern.test(name.slice(0, -suffix.length));
    }
    if (typeof value?.resource !== 'string' || !resourcePattern.test(value.resource)) return false;
    const entry = { value, identity: String(stats.dev) + ':' + String(stats.ino) };
    return Boolean(parseInspector(entry, value.resource, name, name.startsWith('.agdf-i-')));
  } catch { return false; }
}

function inspector(main, path, staged = false) {
  const entry = readLock(path);
  if (!entry) return null;
  const result = parseInspector(entry, main, path, staged);
  if (!result) throw unknown(main);
  return result;
}
function unchanged(entry) {
  const current = readLock(entry.path);
  return current?.identity === entry.identity && current.bytes === entry.bytes;
}

function announceGuard(phase, main, owner, guard) {
  if (ownedLockChannel.hasSubscribers)
    ownedLockChannel.publish({ phase, lock_path: main, token: owner.token, guard });
}

// linkSync is the exclusive acquisition. The descriptor pins the identity
// until the entire protected action, including release, is complete.
function tryGuard(main, role, victim, checkpoint, action) {
  const owner = ownerRecord(), intent = { role, victim: victimOf(victim) };
  const path = guardPath(main, intent), stage = guardStage(main, owner.token);
  let fd, identity, held, published = false;
  announceGuard('intent', main, owner, intent);
  try {
    checkpoint('guard_intent');
    fd = openSync(stage, 'wx', 0o600);
    identity = fileIdentity(fstatSync(fd, { bigint: true }));
    const bytes = JSON.stringify({ version: 1, host: hostname(), resource: basename(main), identity, owner, ...intent }) + '\n';
    writeFileSync(fd, bytes);
    fsyncSync(fd);
    checkpoint('guard_staged');
    const staged = inspector(main, stage, true);
    if (staged?.bytes !== bytes) throw unknown(main);
    try { linkSync(stage, path); }
    catch (error) { if (error.code === 'EEXIST') return false; throw error; }
    published = true;
    held = { ...staged, path };
    if (!unchanged(staged) || !unchanged(held)) throw unknown(main);
    unlinkSync(stage);
    fsyncDirectory(dirname(main));
    checkpoint(role === 'primary' ? 'guard_published' : 'claim_published');
    if (!unchanged(held)) throw unknown(main);
    action(held);
    return true;
  } finally {
    try {
      if (identity && regularId(statPath(stage)) === identity) unlinkSync(stage);
      if (published) {
        if (!held || !unchanged(held)) throw unknown(main);
        unlinkSync(path);
        fsyncDirectory(dirname(main));
      }
      announceGuard('released', main, owner, intent);
    } finally { if (fd !== undefined) closeSync(fd); }
  }
}

function abandoned(entry, exited) {
  return entry.owner.pid === process.pid && entry.owner.token === exited || ownerState(entry.owner) === 'gone';
}

// A claim belongs to one dead generation. Contenders that encounter their
// own abandoned claim must inspect that claim in turn, with a finite budget.
// Restart at the original generation after removing a child. Never carry
// permission across a generation change.
function retireInspector(main, original, checkpoint, exited) {
  const visited = new Set();
  let dead = original;
  for (let budget = 32; budget > 0; budget--) {
    if (!dead || visited.has(dead.owner.token)) throw unknown(main);
    // A live contender is ordinary contention: report the busy lock so bounded waiters retry.
    if (!abandoned(dead, exited)) throw lockError(main);
    visited.add(dead.owner.token);
    const acquired = tryGuard(main, 'claim', dead, checkpoint, claim => {
      if (!unchanged(claim)) throw unknown(main);
      const current = readLock(dead.path);
      // Another contender already retired this record: nothing is left to remove.
      if (!current) return;
      // A replaced record belongs to a newer generation; never carry permission over.
      if (current.identity !== dead.identity || current.bytes !== dead.bytes || !abandoned(dead, exited)) throw lockError(main);
      unlinkSync(dead.path);
      fsyncDirectory(dirname(main));
    });
    if (acquired) {
      if (dead === original) return;
      visited.clear();
      dead = original;
    } else {
      const child = inspector(main, claimPath(main, dead.owner.token));
      if (!child) {
        // The competing claim ended between our attempt and this read; inspect this generation again.
        visited.delete(dead.owner.token);
        continue;
      }
      if (!sameVictim(child.value.victim, victimOf(dead))) throw unknown(main);
      dead = child;
    }
  }
  throw unknown(main);
}

function reclaimAbandonedLock(path, checkpoint, exited) {
  const original = mainLock(path);
  if (!original) return 'absent';
  if (exited && (original.owner.pid !== process.pid || original.owner.token !== exited)) return 'foreign';
  if (!abandoned(original, exited)) throw Object.assign(lockError(path), { lock_owner_status: ownerState(original.owner) });
  for (let attempt = 0; attempt < 3; attempt++) {
    const acquired = tryGuard(path, 'primary', original, checkpoint, guard => {
      const observed = mainLock(path);
      if (!observed) return;
      if (!sameVictim(victimOf(observed), victimOf(original)) || !abandoned(observed, exited)
          || !unchanged(guard) || !unchanged(observed)) throw lockError(path);
      unlinkSync(path);
      fsyncDirectory(dirname(path));
      checkpoint('guard_victim_removed');
    });
    if (acquired) return 'released';
    const old = inspector(path, path + '.reclaim');
    if (!old) continue;
    // A live inspector is contention, as in 0.32.0: report the busy lock without an
    // owner verdict so bounded waiters retry it.
    if (!abandoned(old, exited)) throw lockError(path);
    // A dead inspector's guard is retired whichever generation it names: only one main
    // lock exists, so a victim other than ours is already gone and nothing is adopted.
    retireInspector(path, old, checkpoint);
  }
  throw lockError(path);
}

// Only the executor can attest that this exact thread has exited. Guard
// names are derived from validated tokens, never supplied as removal paths.
export function releaseAbandonedGuard(main, token, intent) {
  if (typeof main !== 'string' || !main.endsWith('.lock') || !LOCK_TOKEN.test(token) ||
      !['primary', 'claim'].includes(intent?.role) || !validVictim(intent.victim)) return 'unknown';
  const ours = entry => entry.owner.pid === process.pid && entry.owner.token === token &&
    entry.value.role === intent.role && sameVictim(entry.value.victim, intent.victim);
  try {
    const staged = inspector(main, guardStage(main, token), true);
    if (staged) {
      if (!ours(staged) || !unchanged(staged)) return 'unknown';
      unlinkSync(staged.path);
    }
    const guard = inspector(main, guardPath(main, intent));
    if (!guard) return 'absent';
    if (!ours(guard)) return 'foreign';
    retireInspector(main, guard, () => {}, token);
    return 'released';
  } catch { return 'guarded'; }
}

function publishOwnedLock(lockPath, owner, checkpoint, identityOf = fileIdentity) {
  const stagedPath = `${lockPath}.${owner.token}.pending`;
  const descriptor = openSync(stagedPath, 'wx', 0o600);
  let identity, published = false;
  const bytes = JSON.stringify(owner) + '\n';
  const idOf = stat => stat?.isFile() ? identityOf(stat) : null;
  const ours = path => identity && idOf(statPath(path)) === identity && readFileSync(path, 'utf8') === bytes;
  try {
    identity = identityOf(fstatSync(descriptor, { bigint: true }));
    writeFileSync(descriptor, bytes, 'utf8');
    fsyncSync(descriptor);
    checkpoint('owner_staged');
    if (!ours(stagedPath)) throw lockError(lockPath);
    linkSync(stagedPath, lockPath);
    published = true;
    checkpoint('owner_published');
    if (!ours(stagedPath) || !ours(lockPath)) throw lockError(lockPath);
    unlinkSync(stagedPath);
    return descriptor;
  } catch (error) {
    try {
      if (published && ours(lockPath)) unlinkSync(lockPath);
      // Without an identity only the exclusive, token-named path proves this file is ours.
      if (identity === undefined) unlinkSync(stagedPath);
      else if (ours(stagedPath)) unlinkSync(stagedPath);
    } catch (cleanup) {
      if (error instanceof Error && Object.isExtensible(error)) error.cleanup_error = cleanup;
    } finally { closeSync(descriptor); }
    throw error;
  }
}

// Ownership announcements let a host that runs writers on threads (the MCP worker
// executor) release a lock whose owning thread was terminated before its finally
// block ran. Owner records keep their format; without subscribers nothing happens.
export const OWNED_LOCK_CHANNEL = "agdf:owned-file-lock";
const ownedLockChannel = channel(OWNED_LOCK_CHANNEL);
function announceOwnedLock(phase, lockPath, token) {
  if (ownedLockChannel.hasSubscribers) ownedLockChannel.publish({ phase, lock_path: lockPath, token });
}

// Releases a lock whose owning thread has actually exited; the caller proves the exit.
// This function proves the record is that thread's own (exact token, this process,
// unchanged bytes) under the same guard as reclaimAbandonedLock. It never throws for
// a foreign, guarded or unknown lock: it reports the outcome and leaves it in place.
export function releaseAbandonedOwnedLock(lockPath, token) {
  if (typeof lockPath !== "string" || !lockPath.endsWith(".lock") || typeof token !== "string" || !LOCK_TOKEN.test(token)) return "unknown";
  try {
    const staged = mainLock(lockPath + '.' + token + '.pending');
    if (staged && staged.owner.pid === process.pid && staged.owner.token === token && unchanged(staged)) unlinkSync(staged.path);
    try { return reclaimAbandonedLock(lockPath, () => {}, token); }
    catch (error) { return statPath(lockPath + '.reclaim') ? 'guarded' : 'unknown'; }
  } catch { return 'unknown'; }
}

// After exclusive publication the lock is ours. A previous inspector that died after
// removing its victim leaves `.reclaim`; retire it only when provably abandoned. Any
// other guard (legacy, foreign host, vanishing) stays for its owner and never fails
// this acquisition. Interruptions raised by the caller's checkpoint still propagate.
function retireOrphanGuard(lockPath, owner, checkpoint) {
  let interrupted = false;
  const forward = stage => {
    try { checkpoint(stage); }
    catch (error) { interrupted = true; throw error; }
  };
  try {
    const orphanPath = lockPath + '.reclaim';
    if (!statPath(orphanPath)) return;
    const orphan = inspector(lockPath, orphanPath);
    if (orphan && abandoned(orphan) && orphan.value.victim.token !== owner.token)
      retireInspector(lockPath, orphan, forward);
  } catch (error) {
    if (interrupted) throw error;
  }
}

export function withOwnedFileLock(path, work, { checkpoint = () => {}, identity: identityOf = fileIdentity } = {}) {
  const lockPath = `${path}.lock`;
  const owner = ownerRecord();
  let lockDescriptor;
  // Announce before staging: a thread stopped right after publication is still known.
  announceOwnedLock("intent", lockPath, owner.token);
  try {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        lockDescriptor = publishOwnedLock(lockPath, owner, checkpoint, identityOf); break;
      } catch (error) {
        if (error.code !== 'EEXIST') throw error;
        try { reclaimAbandonedLock(lockPath, checkpoint); }
        catch (locked) {
          if (attempt < 2 && !existsSync(lockPath)) continue; // Fresh proven absence; no wait/reclaim of an unknown owner.
          throw locked;
        }
        if (attempt === 2) throw lockError(lockPath);
      }
    }
  } catch (error) {
    // No "released" here: if publishOwnedLock's own cleanup failed, the record may still
    // exist, and the host must keep the token to release it after the thread exits.
    // The mark tells a bounded waiter that the work itself never ran.
    if (error && typeof error === "object") error.lock_phase = "acquire";
    throw error;
  }
  const identity = fileIdentity(fstatSync(lockDescriptor, { bigint: true }));
  const ours = () => regularId(statPath(lockPath)) === identity &&
    readFileSync(lockPath, 'utf8') === JSON.stringify(owner) + '\n';
  try {
    // Successful exclusive publication proves the previous victim was absent.
    retireOrphanGuard(lockPath, owner, checkpoint);
    checkpoint("lock_acquired");
    if (!ours()) throw lockError(lockPath);
    const result = work(owner);
    checkpoint("before_lock_release");
    return result;
  } finally {
    try {
      if (ours()) unlinkSync(lockPath);
    } finally { closeSync(lockDescriptor); }
    announceOwnedLock("released", lockPath, owner.token);
    checkpoint("after_lock_release");
  }
}

// Acquisition failures worth another attempt: a lock released between two checks, or Windows still
// reporting a released lock file as delete-pending.
const TRANSIENT_ACQUISITION = new Set(["EPERM", "EACCES", "EBUSY", "ENOENT"]);
function retryableAcquisition(error) {
  if (error?.lock_phase !== "acquire") return false;
  if (error.lock_owner_status === "live") return true;
  if (error.lock_owner_status !== undefined) return false;
  return error.message === "AGDF_RUN_WRITE_LOCKED" || TRANSIENT_ACQUISITION.has(error.code);
}

// Waits a bounded time while the lock cannot be taken for a transient reason (a live owner, contention,
// a delete-pending lock file), then rethrows the last lock error. A corrupt or unknown owner record and
// any failure of the work itself propagate at once; nothing is reclaimed here and the work never repeats.
export function withOwnedFileLockWait(path, work, { waitMs = 0, checkpoint } = {}) {
  const deadline = performance.now() + waitMs;
  for (;;) {
    let started = false;
    try { return withOwnedFileLock(path, owner => { started = true; return work(owner); }, { checkpoint }); }
    catch (error) {
      const remaining = deadline - performance.now();
      // A nested acquisition may carry the same marker. Once this work started,
      // its error must propagate without repeating any of its effects.
      if (started || !retryableAcquisition(error) || remaining <= 0) throw error;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, Math.min(5, remaining));
    }
  }
}

