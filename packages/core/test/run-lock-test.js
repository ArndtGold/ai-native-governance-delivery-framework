import assert from "node:assert/strict";
import fs, { existsSync, lstatSync, mkdtempSync, readFileSync, renameSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { randomUUID } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { subscribe, unsubscribe } from "node:diagnostics_channel";
import { OWNED_LOCK_CHANNEL, releaseAbandonedOwnedLock, withOwnedFileLock } from "../lib/control-state/run-state-writer.js";
import * as filePrimitives from "../lib/owned-file-lock.js";
import * as runWriter from "../lib/control-state/run-state-writer.js";
import { spawn, spawnSync } from "node:child_process";
import { test } from "node:test";

test('exclusive collision, replacements and post-rename reuse preserve foreign files', t => {
  const dir = mkdtempSync(join(tmpdir(), 'agdf-swap-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const dst = join(dir, 'out'), temp = join(dir, 'temp');
  const id = () => lstatSync(temp, { bigint: true }).ino;
  writeFileSync(dst, 'old');
  writeFileSync(temp, 'foreign');
  const original = id();
  assert.throws(() => filePrimitives.atomicWrite(dst, 'new', { temporaryPath: temp }), { code: 'EEXIST' });
  assert.equal(id(), original);
  assert.equal(readFileSync(temp, 'utf8'), 'foreign');
  unlinkSync(temp);
  for (const point of ['temp_written', 'before_rename', 'after_rename']) {
    const failure = Error(point);
    let foreign;
    assert.throws(() => filePrimitives.atomicWrite(dst, 'new', { temporaryPath: temp, checkpoint(stage) {
      if (stage !== point) return;
      if (stage !== 'after_rename') renameSync(temp, join(dir, stage));
      writeFileSync(temp, 'new');
      foreign = id();
      if (stage !== 'before_rename') throw failure;
    } }), e => point === 'before_rename' ? /AGDF/.test(e.message) : e === failure);
    assert.equal(id(), foreign);
    assert.equal(readFileSync(temp, 'utf8'), 'new');
    assert.equal(readFileSync(dst, 'utf8'), point === 'after_rename' ? 'new' : 'old');
    unlinkSync(temp);
  }
});

test('write failure stays primary, retry exhaustion and links never publish a foreign entry', t => {
  const dir = mkdtempSync(join(tmpdir(), 'agdf-failed-swap-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const dst = join(dir, 'out'), temp = join(dir, 'tmp');
  writeFileSync(dst, 'old');
  const writeError = Error('write'), cleanup = Error('cleanup');
  const write = fs.writeFileSync, unlink = fs.unlinkSync;
  try {
    fs.writeFileSync = (path, ...args) => {
      if (typeof path === 'number' && args[0] === 'fixture') throw writeError;
      return write(path, ...args);
    };
    fs.unlinkSync = path => { if (path === temp) throw cleanup; unlink(path); };
    syncBuiltinESMExports();
    assert.throws(() => filePrimitives.atomicWrite(dst, 'fixture', { temporaryPath: temp }),
      error => error === writeError && error.cleanup_error === cleanup);
  } finally { fs.writeFileSync = write; fs.unlinkSync = unlink; syncBuiltinESMExports(); }
  assert.equal(readFileSync(temp).length, 0);
  unlinkSync(temp);
  let attempts = 0;
  const sharing = Object.assign(Error('sharing'), { code: 'EPERM' });
  assert.throws(() => filePrimitives.atomicWrite(dst, 'next', {
    temporaryPath: temp, renameAdapters: {
      platform: 'win32', rename() { attempts++; throw sharing; }, sleep() {},
    },
  }), error => error === sharing);
  assert.equal(attempts, 5);
  assert.equal(existsSync(temp), false);
  assert.throws(() => filePrimitives.fileIdentity({ dev: 1n, ino: 0n }), /IDENTITY_UNAVAILABLE/);
  if (process.platform !== 'win32') {
    assert.throws(() => filePrimitives.atomicWrite(dst, 'next', { temporaryPath: temp, checkpoint(stage) {
      if (stage !== 'temp_written') return;
      renameSync(temp, temp + '.pinned');
      symlinkSync(dst, temp);
    } }), /AGDF_RUN_PATH_INVALID/);
    assert.ok(lstatSync(temp).isSymbolicLink());
    unlinkSync(temp);
  }
  assert.equal(readFileSync(dst, 'utf8'), 'old');
  const order = [];
  filePrimitives.atomicWrite(dst, 'next', { temporaryPath: temp, checkpoint: stage => order.push(stage) });
  assert.deepEqual(order, ['temp_opened', 'temp_written', 'after_file_sync', 'before_rename', 'after_rename', 'after_directory_sync']);
  assert.equal(readFileSync(dst, 'utf8'), 'next');
});

test('reclaim after a real inspector exits, never infer death of a legacy guard', t => {
  const dir = mkdtempSync(join(tmpdir(), 'agdf-inspector-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const target = join(dir, 'run'), main = target + '.lock', guard = main + '.reclaim';
  const source = new URL('../lib/owned-file-lock.js', import.meta.url).href;
  const interrupt = stage => spawnSync(process.execPath, ['--input-type=module', '-e',
    'import {withOwnedFileLock} from ' + JSON.stringify(source) + ';' +
    'withOwnedFileLock(process.argv[1], () => {}, {checkpoint(s){if(s===process.argv[2])process.exit(71)}})',
    target, stage], { encoding: 'utf8' });
  for (const stage of ['guard_intent', 'guard_staged']) {
    assert.equal(interrupt('lock_acquired').status, 71);
    assert.equal(interrupt(stage).status, 71);
    assert.equal(existsSync(guard), false, stage);
    assert.equal(withOwnedFileLock(target, () => 'ok'), 'ok');
  }
  assert.equal(interrupt('lock_acquired').status, 71);
  const stopped = interrupt('guard_published');
  assert.equal(stopped.status, 71, 'inspector must be interruptible after publication: ' + stopped.stderr);
  const bytes = readFileSync(guard), owner = readFileSync(main);
  for (const altered of ['', JSON.stringify({ ...JSON.parse(bytes), host: 'different-host.invalid' })]) {
    writeFileSync(guard, altered);
    assert.throws(() => withOwnedFileLock(target, () => assert.fail()), /AGDF_RUN_WRITE_LOCKED/);
    assert.equal(readFileSync(guard, 'utf8'), altered);
    assert.deepEqual(readFileSync(main), owner);
  }
  writeFileSync(guard, bytes);
  renameSync(guard, guard + '.saved');
  writeFileSync(guard, bytes);
  assert.throws(() => withOwnedFileLock(target, () => assert.fail()), /AGDF_RUN_WRITE_LOCKED/);
  unlinkSync(guard);
  renameSync(guard + '.saved', guard);
  // Crash while arbitrating the first generation, then arbitrate its dead
  // claim. A simultaneous inspector can neither take the claim nor enter work.
  assert.equal(interrupt('claim_published').status, 71);
  let count = 0, competing = false;
  withOwnedFileLock(target, () => count++, { checkpoint(stage) {
    if (stage !== 'claim_published' || competing) return;
    competing = true;
    const contender = interrupt('lock_acquired');
    assert.match(contender.stderr, /AGDF_RUN_WRITE_LOCKED/);
  } });
  assert.equal(competing, true);
  assert.equal(count, 1);
  assert(!existsSync(main) && !existsSync(guard));
  assert.equal(interrupt('lock_acquired').status, 71);
  assert.equal(interrupt('guard_victim_removed').status, 71);
  assert.equal(existsSync(main), false);
  withOwnedFileLock(target, () => count++);
  assert.equal(count, 2);
  assert.equal(existsSync(guard), false, 'a dead inspector cannot poison the next generation');
});

test('Windows rename retry revalidates the open file before a second publication', t => {
  const dir = mkdtempSync(join(tmpdir(), 'agdf-retry-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const dst = join(dir, 'out'), temp = join(dir, 'temp');
  writeFileSync(dst, 'old');
  let tries = 0;
  assert.throws(() => filePrimitives.atomicWrite(dst, 'new', {
    temporaryPath: temp, renameAdapters: {
      platform: 'win32',
      rename() { tries++; throw Object.assign(Error('sharing'), { code: 'EPERM' }); },
      sleep() { renameSync(temp, temp + '.pinned'); writeFileSync(temp, 'new'); },
    },
  }), /AGDF_RUN_PATH_INVALID/);
  assert.equal(tries, 1);
  assert.equal(readFileSync(dst, 'utf8'), 'old');
  assert.equal(readFileSync(temp, 'utf8'), 'new');
});

// Compatibility exports use one actual lock/channel owner, including when a
// launcher imports the primitives without loading Run evaluation dependencies.
for (const name of ['atomicWrite', 'fsyncDirectory', 'withOwnedFileLock', 'releaseAbandonedOwnedLock', 'OWNED_LOCK_CHANNEL']) {
  assert.equal(runWriter[name], filePrimitives[name], `${name} retains the same shared owner`);
}

const root = mkdtempSync(join(tmpdir(), "agdf-lock-owner-"));
const path = join(root, "RUN_STATE.md");
const lock = `${path}.lock`;
try {
  writeFileSync(path, "fixture\n");
  const liveOwner = { schema_version: 1, pid: process.pid, token: randomUUID(), started_at: "2000-01-01T00:00:00.000Z" };
  writeFileSync(lock, `${JSON.stringify(liveOwner)}\n`);
  assert.throws(() => withOwnedFileLock(path, () => {}), /AGDF_RUN_WRITE_LOCKED/);
  assert.equal(JSON.parse(readFileSync(lock, "utf8")).token, liveOwner.token);
  writeFileSync(lock + '.reclaim', 'another inspector');
  assert.throws(() => withOwnedFileLock(path, () => {}), error => error.message === 'AGDF_RUN_WRITE_LOCKED' && error.lock_owner_status === 'live');
  assert.equal(readFileSync(lock + '.reclaim', 'utf8'), 'another inspector');
  writeFileSync(lock, 'unknown owner');
  assert.throws(() => withOwnedFileLock(path, () => {}), error => error.message === 'AGDF_RUN_WRITE_LOCKED' && error.lock_owner_status !== 'live');
  rmSync(lock + '.reclaim');
  writeFileSync(lock, JSON.stringify({ pid: process.pid, token: randomUUID() }));
  assert.throws(() => withOwnedFileLock(path, () => {}), error => error.lock_owner_status === 'unknown');
  for (const malformed of [{ ...liveOwner, token: '-'.repeat(36) }, { ...liveOwner, started_at: '2026-02-30T00:00:00.000Z' }, { ...liveOwner, owner: 'foreign' }]) {
    writeFileSync(lock, JSON.stringify(malformed));
    assert.throws(() => withOwnedFileLock(path, () => {}), error => error.lock_owner_status === 'unknown');
    assert.equal(readFileSync(lock, 'utf8'), JSON.stringify(malformed));
  }
  writeFileSync(lock, 'X'.repeat(4097));
  assert.throws(() => withOwnedFileLock(path, () => {}), /AGDF_RUN_WRITE_LOCKED/);
  assert.equal(readFileSync(lock, 'utf8').length, 4097);
  writeFileSync(lock, "ambiguous lock\n");
  assert.throws(() => withOwnedFileLock(path, () => {}), /AGDF_RUN_WRITE_LOCKED/);
  assert.equal(readFileSync(lock, "utf8"), "ambiguous lock\n");
  const deadOwner = { ...liveOwner, pid: 2147483647, token: randomUUID() };
  writeFileSync(lock, `${JSON.stringify(deadOwner)}\n`);
  assert.equal(withOwnedFileLock(path, () => "reclaimed"), "reclaimed");
  assert.throws(() => readFileSync(lock, "utf8"), /ENOENT/);
  let staged = false;
  withOwnedFileLock(path, () => { assert.equal(staged, true); assert.equal(JSON.parse(readFileSync(lock, 'utf8')).schema_version, 1); },
    { checkpoint(phase) { if (phase === 'owner_staged') { staged = true; assert.equal(existsSync(lock), false, 'Incomplete owner metadata is never published.'); } } });
  assert.throws(() => withOwnedFileLock(path, () => assert.fail('Work must not start'),
    { checkpoint(phase) { if (phase === 'owner_published') throw Error('publication interrupted'); } }), /publication interrupted/);
  assert.equal(existsSync(lock), false, 'A failed handoff releases only its own published lock.');
  assert.throws(() => withOwnedFileLock(path, () => assert.fail('Work must not start'),
    { checkpoint(phase) { if (phase === 'owner_published') { writeFileSync(lock, 'foreign replacement'); throw Error('publication interrupted'); } } }), /publication interrupted/);
  assert.equal(readFileSync(lock, 'utf8'), 'foreign replacement');
  rmSync(lock);

  // Ownership announcements: intent before the owner record exists, released after it is gone.
  const events = [], observe = message => events.push({ ...message, present: existsSync(lock) });
  subscribe(OWNED_LOCK_CHANNEL, observe);
  try {
    withOwnedFileLock(path, owner => assert.equal(events.at(-1).token, owner.token));
    assert.deepEqual(events.map(event => [event.phase, event.lock_path, event.present]), [['intent', lock, false], ['released', lock, false]]);
    assert.equal(events[0].token, events[1].token);
    events.length = 0;
    writeFileSync(lock, `${JSON.stringify(liveOwner)}\n`);
    assert.throws(() => withOwnedFileLock(path, () => {}), /AGDF_RUN_WRITE_LOCKED/);
    assert.deepEqual(events.map(event => event.phase), ['intent'], 'A refused acquisition keeps its token; the host releases nothing it does not own after exit.');
    rmSync(lock);
  } finally { unsubscribe(OWNED_LOCK_CHANNEL, observe); }

  // releaseAbandonedOwnedLock: only the exact own token of this process is removed.
  const ownToken = randomUUID(), own = { schema_version: 1, pid: process.pid, token: ownToken, started_at: "2026-10-17T00:00:00.000Z" };
  writeFileSync(lock, `${JSON.stringify(own)}\n`);
  writeFileSync(`${lock}.${ownToken}.pending`, `${JSON.stringify(own)}\n`);
  assert.equal(releaseAbandonedOwnedLock(lock, ownToken), 'released');
  assert.equal(existsSync(lock), false); assert.equal(existsSync(`${lock}.${ownToken}.pending`), false);
  assert.equal(existsSync(`${lock}.reclaim`), false, 'The reclaim guard is released.');
  assert.equal(releaseAbandonedOwnedLock(lock, ownToken), 'absent');
  for (const [record, outcome] of [[{ ...own, token: randomUUID() }, 'foreign'], [{ ...own, pid: process.pid === 1 ? 2 : 1 }, 'foreign'], [{ pid: process.pid, token: ownToken }, 'unknown']]) {
    const bytes = `${JSON.stringify(record)}\n`; writeFileSync(lock, bytes);
    assert.equal(releaseAbandonedOwnedLock(lock, ownToken), outcome);
    assert.equal(readFileSync(lock, 'utf8'), bytes, `A ${outcome} lock is left unchanged.`);
  }
  writeFileSync(lock, `${JSON.stringify(own)}\n`); writeFileSync(`${lock}.reclaim`, 'another inspector');
  assert.equal(releaseAbandonedOwnedLock(lock, ownToken), 'guarded');
  assert.equal(readFileSync(`${lock}.reclaim`, 'utf8'), 'another inspector'); rmSync(`${lock}.reclaim`);
  assert.equal(releaseAbandonedOwnedLock(lock, 'not-a-token'), 'unknown');
  assert.equal(releaseAbandonedOwnedLock(path, ownToken), 'unknown', 'Only a lock path is accepted.');
  assert.equal(releaseAbandonedOwnedLock(lock, ownToken), 'released');
} finally { rmSync(root, { recursive: true, force: true }); }

// Structure slice SDD-005: one bounded wait for a live owner, shared by the journal and the activity store.
const waitRoot = mkdtempSync(join(tmpdir(), "agdf-lock-wait-"));
try {
  const waitPath = join(waitRoot, "store.json");
  const waitLock = `${waitPath}.lock`;
  const liveRecord = `${JSON.stringify({ schema_version: 1, pid: process.pid, token: randomUUID(), started_at: "2000-01-01T00:00:00.000Z" })}
`;
  writeFileSync(waitLock, liveRecord);
  let ran = false;
  const started = performance.now();
  assert.throws(() => filePrimitives.withOwnedFileLockWait(waitPath, () => { ran = true; }, { waitMs: 40 }),
    error => error.message === "AGDF_RUN_WRITE_LOCKED" && error.lock_owner_status === "live");
  assert.ok(performance.now() - started >= 35, "a live owner is waited for until the bound");
  assert.equal(ran, false);
  assert.equal(readFileSync(waitLock, "utf8"), liveRecord, "the live owner's lock is not reclaimed");
  writeFileSync(waitLock, "unknown owner");
  const unknownStart = performance.now();
  assert.throws(() => filePrimitives.withOwnedFileLockWait(waitPath, () => {}, { waitMs: 500 }),
    error => error.message === "AGDF_RUN_WRITE_LOCKED" && error.lock_owner_status !== "live");
  assert.ok(performance.now() - unknownStart < 400, "an owner that is not live is never waited for");
  writeFileSync(waitLock, "x".repeat(5000));
  const oversizedStart = performance.now();
  assert.throws(() => filePrimitives.withOwnedFileLockWait(waitPath, () => {}, { waitMs: 500 }),
    error => error.message === "AGDF_RUN_WRITE_LOCKED" && error.lock_owner_status === "unknown");
  assert.ok(performance.now() - oversizedStart < 400, "a lock record that cannot name its owner is never waited for");
  rmSync(waitLock);
  assert.equal(filePrimitives.withOwnedFileLockWait(waitPath, () => "done", { waitMs: 40 }), "done");
  assert.equal(existsSync(waitLock), false, "a free lock is taken and released");

  // SCN-018 (AC-013): a transient acquisition failure, as Windows reports for a delete-pending lock file,
  // is retried within the bound; the work runs once.
  let failures = 0, runs = 0;
  const flaky = stage => {
    if (stage === "owner_staged" && failures < 2) {
      failures++;
      throw Object.assign(new Error("EPERM: operation not permitted, link"), { code: "EPERM" });
    }
  };
  assert.equal(filePrimitives.withOwnedFileLockWait(waitPath, () => { runs++; return "taken"; }, { waitMs: 250, checkpoint: flaky }), "taken");
  assert.deepEqual([failures, runs], [2, 1], "two transient failures, then one run of the work");
  assert.equal(existsSync(waitLock), false);
  assert.throws(() => filePrimitives.withOwnedFileLock(waitPath, () => {}, { checkpoint: stage => { if (stage === "owner_staged") throw Object.assign(new Error("EPERM"), { code: "EPERM" }); } }),
    error => error.code === "EPERM" && error.lock_phase === "acquire", "an acquisition failure carries its phase");
  // A failure of the work itself is never repeated, whatever its code.
  let attempts = 0;
  const workStart = performance.now();
  assert.throws(() => filePrimitives.withOwnedFileLockWait(waitPath, () => { attempts++; throw Object.assign(new Error("EPERM: write"), { code: "EPERM" }); }, { waitMs: 250 }),
    error => error.code === "EPERM" && error.lock_phase === undefined);
  assert.equal(attempts, 1, "the work runs once");
  assert.ok(performance.now() - workStart < 200, "a work failure is not waited on");
  assert.equal(existsSync(waitLock), false, "the lock is released after a work failure");
  // An inner acquisition error belongs to work that already started under this
  // outer lock, even though the inner helper labels its own acquisition phase.
  for (const code of ['ENOENT', 'EPERM', 'EACCES', 'EBUSY']) {
    let nestedAttempts = 0;
    const expected = Object.assign(new Error('nested acquisition'), { code });
    assert.throws(() => filePrimitives.withOwnedFileLockWait(waitPath, () => {
      nestedAttempts++;
      return filePrimitives.withOwnedFileLock(join(waitRoot, 'inner'), () => {}, {
        checkpoint: stage => { if (stage === 'owner_staged') throw expected; },
      });
    }, { waitMs: 250 }), error => error === expected);
    assert.equal(nestedAttempts, 1, `${code}: a nested acquisition must not repeat the work`);
    assert.equal(existsSync(waitLock), false);
  }
  // A failure that persists ends at the bound with the last acquisition error.
  const boundStart = performance.now();
  assert.throws(() => filePrimitives.withOwnedFileLockWait(waitPath, () => {}, { waitMs: 60,
    checkpoint: stage => { if (stage === "owner_staged") throw Object.assign(new Error("EBUSY"), { code: "EBUSY" }); } }),
  error => error.code === "EBUSY");
  assert.ok(performance.now() - boundStart >= 55, "a persistent transient failure is retried until the bound");
} finally { rmSync(waitRoot, { recursive: true, force: true }); }

const lockModule = new URL('../lib/owned-file-lock.js', import.meta.url).href;
const lockChild = (body, ...args) => spawnSync(process.execPath, ['--input-type=module', '-e',
  'import {withOwnedFileLock} from ' + JSON.stringify(lockModule) + ';' + body, ...args], { encoding: 'utf8' });
const exitAt = 'withOwnedFileLock(process.argv[1], () => {}, {checkpoint(s){if(s===process.argv[2])process.exit(71)}})';

test('a live reclaim of the same dead lock is a retryable busy lock', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'agdf-contention-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const target = join(dir, 'run'), main = target + '.lock', held = join(dir, 'guard-held');
  assert.equal(lockChild(exitAt, target, 'lock_acquired').status, 71, 'a writer exits while it holds the lock');
  // A second process reclaims the dead lock and keeps its guard until the marker disappears.
  const holder = spawn(process.execPath, ['--input-type=module', '-e',
    'import {withOwnedFileLock} from ' + JSON.stringify(lockModule) + ';import {writeFileSync,existsSync} from "node:fs";' +
    'withOwnedFileLock(process.argv[1], () => {}, {checkpoint(s){if(s!=="guard_published")return;writeFileSync(process.argv[2],"held");' +
    'while(existsSync(process.argv[2]))Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,10)}})', target, held], { stdio: 'ignore' });
  const exited = new Promise(resolve => holder.on('exit', resolve));
  try {
    for (const deadline = Date.now() + 15000; !existsSync(held);) {
      assert.ok(Date.now() < deadline, 'the reclaiming process publishes its guard');
      await new Promise(resolve => setTimeout(resolve, 10));
    }
    assert.throws(() => withOwnedFileLock(target, () => assert.fail('work must not run during contention')),
      error => error.message === 'AGDF_RUN_WRITE_LOCKED' && error.lock_phase === 'acquire' && error.lock_owner_status === undefined,
      'contention with a live reclaimer is the retryable busy lock of 0.32.0');
    assert.ok(existsSync(main), 'the dead record stays for the live reclaimer');
  } finally { rmSync(held, { force: true }); }
  assert.equal(await exited, 0);
  let runs = 0;
  assert.equal(filePrimitives.withOwnedFileLockWait(target, () => ++runs, { waitMs: 5000 }), 1);
  assert.equal(existsSync(main), false);
});

test('a leftover reclaim guard never fails an acquisition without a main lock', t => {
  const dir = mkdtempSync(join(tmpdir(), 'agdf-orphan-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const target = join(dir, 'run'), main = target + '.lock', guard = main + '.reclaim';
  assert.equal(lockChild(exitAt, target, 'lock_acquired').status, 71);
  assert.equal(lockChild(exitAt, target, 'guard_published').status, 71, 'an inspector exits while it holds its guard');
  const current = readFileSync(guard, 'utf8');
  unlinkSync(main);
  // An empty 0.32.x guard and a guard written under another host name cannot be proven abandoned.
  for (const variant of ['', JSON.stringify({ ...JSON.parse(current), host: 'different-host.invalid' }) + '\n']) {
    writeFileSync(guard, variant);
    let runs = 0;
    assert.equal(withOwnedFileLock(target, () => ++runs), 1, 'the work runs once beside ' + JSON.stringify(variant.slice(0, 16)));
    assert.equal(existsSync(main), false, 'the lock is released');
    assert.equal(readFileSync(guard, 'utf8'), variant, 'the unprovable guard stays byte-identical');
  }
  // A guard that disappears while it is read, after it was seen.
  writeFileSync(guard, current);
  const read = fs.readFileSync;
  let vanished = 0;
  try {
    fs.readFileSync = (path, ...args) => {
      if (path !== guard) return read(path, ...args);
      vanished++;
      unlinkSync(guard);
      throw Object.assign(new Error('ENOENT: guard released during the read'), { code: 'ENOENT' });
    };
    syncBuiltinESMExports();
    let runs = 0;
    assert.equal(withOwnedFileLock(target, () => ++runs), 1);
  } finally { fs.readFileSync = read; syncBuiltinESMExports(); }
  assert.equal(vanished, 1, 'the guard vanished during its inspection');
  assert.equal(existsSync(main) || existsSync(guard), false);
});

test('reclaim contention over one dead guard ends in exactly one retirement', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'agdf-retire-race-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const target = join(dir, 'run'), main = target + '.lock', guard = main + '.reclaim', working = join(dir, 'competitor-working');
  assert.equal(lockChild(exitAt, target, 'lock_acquired').status, 71);
  assert.equal(lockChild(exitAt, target, 'guard_published').status, 71);
  const pause = () => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 10);
  // B has read the dead guard and is about to claim it when A retires it,
  // reclaims the dead lock and still holds its own lock.
  let intents = 0, exited;
  try {
    assert.throws(() => withOwnedFileLock(target, () => assert.fail('work must not run while the competitor holds the lock'), { checkpoint(stage) {
      if (stage !== 'guard_intent' || ++intents !== 2) return;
      const competitor = spawn(process.execPath, ['--input-type=module', '-e',
        'import {withOwnedFileLock} from ' + JSON.stringify(lockModule) + ';import {writeFileSync,existsSync} from "node:fs";' +
        'withOwnedFileLock(process.argv[1], () => {writeFileSync(process.argv[2],"working");' +
        'while(existsSync(process.argv[2]))Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,10)})', target, working], { stdio: 'ignore' });
      exited = new Promise(resolve => competitor.on('exit', resolve));
      for (const deadline = Date.now() + 15000; !existsSync(working); pause())
        assert.ok(Date.now() < deadline, 'the competitor acquires the lock');
    } }), error => error.message === 'AGDF_RUN_WRITE_LOCKED' && error.lock_phase === 'acquire' && error.lock_owner_status !== 'unknown',
    'the loser of the retirement sees a busy lock, never an unconfirmed owner');
  } finally { rmSync(working, { force: true }); }
  assert.equal(await exited, 0);
  assert.equal(existsSync(guard), false, 'the guard was retired exactly once');
  let runs = 0;
  assert.equal(filePrimitives.withOwnedFileLockWait(target, () => ++runs, { waitMs: 5000 }), 1);
  assert.equal(existsSync(main), false);
});

test('a dead guard for an earlier generation is retired beside a newer dead lock', t => {
  const dir = mkdtempSync(join(tmpdir(), 'agdf-old-generation-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const target = join(dir, 'run'), main = target + '.lock', guard = main + '.reclaim';
  assert.equal(lockChild(exitAt, target, 'lock_acquired').status, 71);
  assert.equal(lockChild(exitAt, target, 'guard_victim_removed').status, 71, 'the inspector removed its victim and died');
  assert.equal(lockChild(exitAt, target, 'owner_published').status, 71, 'a newer writer died before retiring that guard');
  assert.ok(existsSync(main) && existsSync(guard));
  let runs = 0;
  assert.equal(withOwnedFileLock(target, () => ++runs), 1);
  assert.equal(existsSync(main) || existsSync(guard), false);
});

test('a checkpoint interruption during orphan retirement still propagates', t => {
  const dir = mkdtempSync(join(tmpdir(), 'agdf-orphan-interrupt-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const target = join(dir, 'run'), main = target + '.lock', guard = main + '.reclaim';
  assert.equal(lockChild(exitAt, target, 'lock_acquired').status, 71);
  assert.equal(lockChild(exitAt, target, 'guard_victim_removed').status, 71);
  assert.ok(!existsSync(main) && existsSync(guard));
  const stop = new Error('interrupted while retiring the orphan guard');
  assert.throws(() => withOwnedFileLock(target, () => assert.fail('work must not run'),
    { checkpoint(stage) { if (stage === 'claim_published') throw stop; } }), error => error === stop);
  assert.equal(existsSync(main), false, 'the acquired lock is released');
  assert.ok(existsSync(guard), 'the interrupted retirement leaves the guard');
  let runs = 0;
  assert.equal(withOwnedFileLock(target, () => ++runs), 1);
  assert.equal(existsSync(guard), false);
});

test('a filesystem without inode numbers fails explicitly and leaves no staged files', t => {
  const dir = mkdtempSync(join(tmpdir(), 'agdf-inode-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const noInode = stat => filePrimitives.fileIdentity({ dev: stat.dev, ino: 0n });
  assert.throws(() => filePrimitives.withOwnedFileLock(join(dir, 'run'), () => assert.fail('work must not run'), { identity: noInode }),
    error => error.message === 'AGDF_FILE_IDENTITY_UNAVAILABLE' && error.lock_phase === 'acquire');
  assert.deepEqual(fs.readdirSync(dir), [], 'no .pending owner record remains');
  const file = join(dir, 'state.json');
  writeFileSync(file, 'old');
  let calls = 0;
  // The folder and the old file have identities; only the newly created temporary file has none.
  const lateFailure = stat => ++calls > 2 ? noInode(stat) : filePrimitives.fileIdentity(stat);
  assert.throws(() => filePrimitives.atomicWrite(file, 'new', { identity: lateFailure }), /AGDF_FILE_IDENTITY_UNAVAILABLE/);
  assert.deepEqual(fs.readdirSync(dir), ['state.json'], 'no .tmp- file remains');
  assert.equal(readFileSync(file, 'utf8'), 'old');
});

console.log("Run lock owner recovery passed.");
