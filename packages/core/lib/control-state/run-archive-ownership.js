// Private transaction metadata. Never include a device ID in the portable
// manifest or derive a path from the contents of the ownership index.
import { lstatSync, mkdirSync, readFileSync, readdirSync, rmdirSync, unlinkSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { atomicWrite, fileIdentity, fsyncDirectory } from '../owned-file-lock.js';
import { byteDigest } from './run-revision-history.js';

const stat = path => lstatSync(path, { bigint: true, throwIfNoEntry: false });
const fail = () => { throw Error('AGDF_RUN_STEP_RECOVERY_REQUIRED'); };
function id(path, directory = false) {
  const item = stat(path);
  if (!item) return null;
  if (directory ? !item.isDirectory() : !item.isFile()) fail();
  return fileIdentity(item);
}
const marker = journal => JSON.stringify({ operation_id: journal.operation_id, manifest_digest: journal.archive.digest }) + '\n';

// The index uses an operation-specific temporary name so that recovery can
// recognize an interrupted index update of this transaction.
const indexTemporary = (proof, journal) => join(proof, 'index.json.tmp-' + journal.operation_id);
const initialIndex = (dir, proof, journal) => ({ version: 1, operation: journal.operation_id, digest: journal.archive.digest,
  directory: id(dir, true), proof: id(proof, true), phase: 'writing', slots: {} });

export function stageArchiveFiles(dir, journal, ownerCheckpoint) {
  const proof = join(dir, '.proof');
  mkdirSync(proof, { mode: 0o700 });
  const index = initialIndex(dir, proof, journal);
  fsyncDirectory(dir);
  function write(name, bytes, checkpoint) {
    const path = name.endsWith('.bin') ? join(dir, 'files', name) : join(dir, name);
    atomicWrite(path, bytes, {
      temporaryPath: path + '.tmp-' + journal.operation_id, checkpoint,
      witness: { path: join(proof, name), record(identity) {
        index.slots[name] = identity;
        atomicWrite(join(proof, 'index.json'), JSON.stringify(index), { temporaryPath: indexTemporary(proof, journal),
          ...(checkpoint ? { checkpoint: stage => checkpoint('index_' + stage) } : {}) });
      } },
    });
  }
  write('OWNER.json', marker(journal), ownerCheckpoint);
  return write;
}

// Called with the Run lock after validating either the old sources (rollback)
// or the sealed revision and exact receipt (commit). Validate the whole set
// before retiring any entry. An interrupted retirement can only lose entries.
export function reconcileArchive(dirs, journal, expected) {
  const rollback = Boolean(expected);
  const phase = rollback ? 'rollback' : 'commit';
  const present = [dirs.stage, dirs.final].filter(path => id(path, true));
  if (!present.length && rollback) return;
  if (present.length !== 1 || (!rollback && present[0] !== dirs.final)) fail();
  const dir = present[0], proof = join(dir, '.proof'), files = join(dir, 'files');
  if (!id(proof, true)) {
    if (rollback) fail();
    return; // A validated committed archive can already be retired or predate proofs.
  }
  const path = join(proof, 'index.json'), indexTemp = indexTemporary(proof, journal);
  let indexId = id(path);
  // Staging records OWNER.json first. Before that record exists, only a rollback
  // can meet the stage, and OWNER.json is then the single in-flight entry.
  if (!indexId && !rollback) fail();
  if (indexId && stat(path).size > BigInt(2048 + 128 * journal.archive.files.length)) fail();
  const raw = indexId ? readFileSync(path, 'utf8') : null;
  const initial = initialIndex(dir, proof, journal);
  const index = raw !== null ? JSON.parse(raw) : initial;
  if (!['writing', phase].includes(index?.phase) || !index.slots || Array.isArray(index.slots) ||
      typeof index.slots !== 'object' || raw !== null &&
      raw !== JSON.stringify({ ...initial, phase: index.phase, slots: index.slots })) fail();
  const names = ['OWNER.json', ...journal.archive.files, 'manifest.json'];
  const slots = Object.keys(index.slots);
  // Before the first OWNER slot, recovery itself can publish an empty rollback
  // index and then stop. Staging cannot yet have created the files directory.
  if (!slots.length && (id(files, true) || raw !== null && index.phase !== 'rollback')) fail();
  const identities = new Set(Object.values(index.slots));
  if (slots.some((name, i) => name !== names[i]) || identities.size !== slots.length) fail();
  for (const value of identities) if (typeof value !== 'string' || !/^[0-9]+:[1-9][0-9]*$/u.test(value)) fail();
  // Staging writes one name at a time, so an interrupted rollback can hold at most
  // the next unrecorded name in staging order.
  const inFlight = rollback && dir === dirs.stage ? names[slots.length] : undefined;
  const suffix = '.tmp-' + journal.operation_id;
  const allowed = list => new Set(list.flatMap(name => [name, name + suffix]));
  const outer = allowed(['OWNER.json', 'manifest.json']), inner = allowed(journal.archive.files);
  const links = new Set(['index.json', basename(indexTemp), ...slots, ...(inFlight ? [inFlight] : [])]);
  if (readdirSync(dir).some(name => !outer.has(name) && name !== '.proof' && name !== 'files') ||
      readdirSync(proof).some(name => !links.has(name)) ||
      (id(files, true) && readdirSync(files).some(name => !inner.has(name)))) fail();

  const payloads = [], witnesses = [];
  let linked;
  for (const [i, name] of names.entries()) {
    const final = name.endsWith('.bin') ? join(files, name) : join(dir, name);
    const temp = final + suffix, link = join(proof, name);
    const a = id(final), b = id(temp), w = id(link), recorded = index.slots[name];
    if (!recorded && name === inFlight && !a && (b || w)) {
      // atomicWrite creates the temp before linking it and records the slot
      // before writing any bytes. A witness alone cannot prove this entry.
      if (!b || w && b !== w || identities.has(b)) fail();
      const check = () => {
        if (id(dir, true) !== index.directory || id(proof, true) !== index.proof || id(path) !== indexId ||
            id(temp) !== b || id(link) !== w || stat(temp).size !== 0n) fail();
      };
      check();
      payloads.push({ data: temp, check });
      if (w) {
        linked = w;
        witnesses.push({ link, recorded: w });
      }
      continue;
    }
    if (a && b || !rollback && !a || (a || b || w) && !recorded) fail();
    if (!recorded) continue;
    if ((a || b) && (a || b) !== recorded || w && w !== recorded) fail();
    if (index.phase === 'writing' && (!w || !(a || b))) fail();
    if (rollback && (a || b) && !w) fail();
    const data = a ? final : b ? temp : null;
    const bytes = name === 'OWNER.json' ? Buffer.from(marker(journal)) :
      !rollback ? null : name === 'manifest.json' ? Buffer.from(expected.text) : expected.files[i - 1].bytes;
    // The committed manifest and snapshots were checked by the receipt validator.
    const expectedDigest = name === 'manifest.json' ? journal.archive.digest : journal.archive.sources[i - 1]?.digest;
    const check = () => {
      if (id(dir, true) !== index.directory || id(proof, true) !== index.proof ||
          id(path) !== indexId || id(link) !== w || data && id(data) !== recorded) fail();
      const target = data ?? (w ? link : null);
      if (!target) return;
      if (bytes && stat(target).size > BigInt(bytes.length)) fail();
      const observed = readFileSync(target);
      if (bytes ? !(a ? bytes : bytes.subarray(0, observed.length)).equals(observed)
                : byteDigest(observed) !== expectedDigest) fail();
    };
    check();
    if (rollback && data) payloads.push({ data, check });
    if (w) witnesses.push({ link, recorded });
  }
  if (id(path) !== indexId || raw !== null && readFileSync(path, 'utf8') !== raw) fail();
  // Persist a proven pair before unlinking its payload. A later retry can
  // then verify the remaining witness against its recorded identity.
  const next = linked ? { ...index, slots: { ...index.slots, [inFlight]: linked } } : index;
  const retiring = JSON.stringify({ ...next, phase });
  const tempId = id(indexTemp);
  if (tempId) {
    // Only the next witnessed slot or the retirement transition could be in
    // progress. Check every byte, including a partial write of either index.
    if (index.phase !== 'writing' && !linked) fail();
    const temporary = stat(indexTemp);
    if (temporary.nlink !== 1n || temporary.size > BigInt(2048 + 128 * journal.archive.files.length)) fail();
    const observed = readFileSync(indexTemp);
    const matches = text => Buffer.from(text).subarray(0, observed.length).equals(observed);
    if (!matches(retiring) && !(linked && matches(JSON.stringify(next)))) fail();
    if (id(indexTemp) !== tempId || id(proof, true) !== index.proof || id(path) !== indexId) fail();
    unlinkSync(indexTemp);
    fsyncDirectory(proof);
  }
  if (raw !== retiring) {
    atomicWrite(path, retiring, { temporaryPath: indexTemp });
    indexId = id(path);
  }
  // Reverse order keeps OWNER until all payloads have been dealt with.
  for (const { data, check } of payloads.reverse()) {
    check();
    unlinkSync(data);
    fsyncDirectory(dirname(data));
  }
  if (rollback && id(files, true)) rmdirSync(files);
  for (const { link, recorded } of witnesses.reverse()) {
    if (id(proof, true) !== index.proof || id(link) !== recorded || id(path) !== indexId) fail();
    unlinkSync(link);
  }
  fsyncDirectory(proof);
  if (id(path) !== indexId || readFileSync(path, 'utf8') !== retiring) fail();
  unlinkSync(path);
  rmdirSync(proof);
  fsyncDirectory(dir);
  if (rollback) { rmdirSync(dir); fsyncDirectory(dirname(dir)); }
}
