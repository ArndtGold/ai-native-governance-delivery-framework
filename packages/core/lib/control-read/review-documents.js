// Repository documentation has a separate boundary. Never relax captureControlScope
// or pass repository paths through a control view.
import { lstatSync } from 'node:fs';
import { join } from 'node:path';
import { capturedFile, fail } from './snapshot.js';

export function reviewDocumentPath(path) {
  return typeof path === 'string' && path.length <= 384
    && /^(?:docs\/(?:[a-z0-9][a-z0-9._-]*\/)*[a-z0-9][a-z0-9._-]*|plugins\/agdf\/(?:meta\/contracts\/[a-z0-9-]+|skills\/[a-z0-9-]+\/SKILL)|README|SECURITY|GOVERNANCE|CONTRIBUTING|CODE_OF_CONDUCT)\.md$/iu.test(path)
    && !/(?:^|\/)(?:private|secrets?|credentials?|node_modules)(?:[._/-]|$)/iu.test(path);
}

const identity = s => [s.dev, s.ino, s.mode].join(':');
export function reviewDocuments(root, deadline, checkpoint) {
  const sources = new Map(), directories = new Map(), absent = new Set();
  let total = 0;
  function verify(path) {
    const s = lstatSync(path, { bigint: true });
    if (!s.isDirectory() || s.isSymbolicLink()) fail('resource_denied');
    if (directories.has(path) && directories.get(path) !== identity(s)) fail('source_changed');
    directories.set(path, identity(s));
  }
  function ancestors(path) {
    verify(root);
    const parts = path.slice(root.length + 1).split(/[\\/]/u);
    let at = root;
    for (const part of parts.slice(0, -1)) { at = join(at, part); verify(at); }
  }
  function read(relative) {
    if (!reviewDocumentPath(relative)) fail('resource_denied');
    if (sources.has(relative)) return sources.get(relative);
    if (absent.has(relative)) return null;
    if (sources.size + absent.size >= 32 || Date.now() > deadline) fail('resource_limit');
    const path = join(root, relative);
    let stat;
    try {
      ancestors(path);
      stat = lstatSync(path, { bigint: true });
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      absent.add(relative);
      return null;
    }
    if (!stat.isFile() || stat.nlink !== 1n) fail('resource_denied');
    if (stat.size > 524288n || (total += Number(stat.size)) > 4194304) fail('resource_limit');
    const entry = capturedFile(path, stat, deadline, ancestors, checkpoint);
    sources.set(relative, entry);
    return entry;
  }
  function revalidate() {
    for (const [relative, entry] of sources) {
      const current = capturedFile(join(root, relative), entry.stats, deadline, ancestors);
      if (current.digest !== entry.digest || current.stats.nlink !== 1n) fail('source_changed');
    }
    for (const relative of absent) {
      const path = join(root, relative);
      try { ancestors(path); lstatSync(path); fail('source_changed'); }
      catch (error) { if (error.code !== 'ENOENT') throw error; }
    }
    for (const path of directories.keys()) verify(path);
  }
  return { read, revalidate, generation: () => [...sources].map(([path, s]) => [path, s.signature, s.digest]) };
}
