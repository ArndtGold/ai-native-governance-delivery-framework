import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { captureControl } from '../lib/control-read/snapshot.js';
import { reviewDocuments } from '../lib/control-read/review-documents.js';
import { symlinkOrSkip } from './control-cockpit-fixtures.js';
const setup = () => { const root = fs.realpathSync(fs.mkdtempSync(join(tmpdir(), 'control-capture-'))); fs.mkdirSync(join(root, '.agdf/control'), { recursive: true }); fs.writeFileSync(join(root, '.agdf/control/a.txt'), 'before'); return root; };
test('UR documentation reads enforce exact ceilings, present and absent members, and link identity', t => {
  const root = setup();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const docs = join(root, 'docs');
  fs.mkdirSync(docs);
  const fresh = () => reviewDocuments(root, Date.now() + 10000);
  const selected = fresh();
  for (let i = 0; i < 8; i++) {
    fs.writeFileSync(join(docs, i + '.md'), Buffer.alloc(524288, 65));
    assert.equal(selected.read('docs/' + i + '.md').bytes.length, 524288);
  }
  selected.revalidate();
  fs.writeFileSync(join(docs, 'extra.md'), 'x');
  assert.throws(() => selected.read('docs/extra.md'), /resource_limit/);
  fs.appendFileSync(join(docs, '0.md'), 'x');
  assert.throws(() => fresh().read('docs/0.md'), /resource_limit/);
  assert.throws(() => selected.revalidate(), /source_changed/);
  const absent = fresh();
  for (let i = 0; i < 32; i++) assert.equal(absent.read('docs/unknown' + i + '.md'), null);
  assert.throws(() => absent.read('docs/another.md'), /resource_limit/);
  fs.writeFileSync(join(docs, 'unknown0.md'), 'added');
  assert.throws(() => absent.revalidate(), /source_changed/);
  fs.linkSync(join(docs, 'extra.md'), join(docs, 'alias.md'));
  assert.throws(() => fresh().read('docs/alias.md'), /resource_denied/);
  if (symlinkOrSkip(docs, join(docs, 'sub'), t, 'dir'))
    assert.throws(() => fresh().read('docs/sub/1.md'), /resource_denied/);
});
test('SCN-013: private immutable bytes, edits and membership invalidate revalidation', () => {
  const root = setup(); try {
    const path = join(root, '.agdf/control/a.txt'), view = captureControl(root);
    const bytes = view.readFileSync(path); bytes.fill(0); assert.equal(view.readFileSync(path, 'utf8'), 'before');
    fs.writeFileSync(path, 'after!'); assert.equal(view.readFileSync(path, 'utf8'), 'before'); assert.throws(() => view.revalidate(), /source_changed/);
    const fresh = captureControl(root); fs.writeFileSync(join(root, '.agdf/control/new.txt'), 'new'); assert.throws(() => fresh.revalidate(), /source_changed/);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});
test('SCN-013: deterministic mutations during capture retry once, then fail', () => {
  for (const operation of ['edit', 'rename', 'restore', 'ancestor']) {
    const root = setup(); let captures = 0;
    try { assert.throws(() => captureControl(root, { checkpoint(phase) {
      if (phase !== 'captured') return; captures++;
      const path = join(root, '.agdf/control/a.txt');
      if (operation === 'edit') fs.writeFileSync(path, String(captures));
      if (operation === 'restore') {
        fs.writeFileSync(path, 'temp'); fs.writeFileSync(path, 'before');
        // Windows signs files without ctime, and a rewrite inside one timestamp tick keeps the old mtime (the
        // captured bytes then still equal the source). Place the restore on a later tick, as any real one is.
        if (process.platform === 'win32') fs.utimesSync(path, new Date(), new Date(Date.now() + 1000));
      }
      if (operation === 'rename') { fs.renameSync(path, path + '.old'); fs.writeFileSync(path, 'before'); }
      if (operation === 'ancestor') { fs.renameSync(join(root, '.agdf/control'), join(root, '.agdf/control-old-' + captures)); fs.mkdirSync(join(root, '.agdf/control')); fs.writeFileSync(path, 'before'); }
    } }), /source_changed/); assert.equal(captures, 2); }
    finally { fs.rmSync(root, { recursive: true, force: true }); }
  }
});
test('SCN-023: file and ancestor symlinks and out-of-control reads are denied', () => {
  const root = setup(); try {
    const view = captureControl(root);
    assert.throws(() => view.readFileSync(join(root, 'secret')), /resource_denied/);
    if (!symlinkOrSkip(join(root, '.agdf/control/a.txt'), join(root, '.agdf/control/link'))) return;
    assert.throws(() => captureControl(root), /resource_denied/);
    fs.unlinkSync(join(root, '.agdf/control/link')); fs.renameSync(join(root, '.agdf/control'), join(root, '.agdf/elsewhere'));
    fs.symlinkSync(join(root, '.agdf/elsewhere'), join(root, '.agdf/control')); assert.throws(() => view.revalidate(), /resource_denied/);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});
test('SCN-026: inclusive file-count/per-file/aggregate boundaries and time limit', () => {
  const root = setup(); try {
    assert.equal(captureControl(root, { limits: { files: 1, file: 6, total: 6 } }).byte_count, 6);
    for (const limits of [{ files: 0 }, { file: 5 }, { total: 5 }]) assert.throws(() => captureControl(root, { limits }), /resource_limit/);
    assert.throws(() => captureControl(root, { limits: { timeout: -1 } }), /timeout/);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});
