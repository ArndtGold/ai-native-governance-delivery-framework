import { createHash } from 'node:crypto';
import { readArtefactBindings } from './artefact-bindings.js';
import { readEvidenceBindings } from './evidence-bindings.js';
import { readRunOperations } from './run-operations.js';
import { readSourceRevisions } from './run-source-revisions.js';
import { containedRegularFile } from './contained-file.js';
import { canonicalRunText } from './run-text.js';
import { parseControlState } from './run-state-document.js';
import { readFileSync } from '../control-read/fs.js';

const sha256 = value => `sha256:${createHash('sha256').update(value).digest('hex')}`;

// Approval and presentation records bind the exact artefact bytes, while the
// version entries below bind its canonical text. A CRLF or BOM document only
// matches through the canonical digest of the same, unchanged file.
export function presentedDocumentVersionFields(root, content, gate, artefactDigest) {
  if (!['UR', 'PRD', 'SD', 'TP'].includes(gate)) return {};
  try {
    const file = containedRegularFile(root, parseControlState(content).artefacts.get(gate)?.path ?? '');
    if (file.status !== 'valid') return {};
    const bytes = readFileSync(file.path);
    if (sha256(bytes) !== artefactDigest) return {};
    return documentVersionFields(content, gate, sha256(canonicalRunText(bytes.toString('utf8'))));
  } catch { return {}; }
}

// A decision receipt lists the canonical digest of each decided source.
export function decidedSourceDigest(sources, gate, fallback) {
  return (Array.isArray(sources) ? sources.find(row => row?.type === gate)?.digest : undefined) ?? fallback;
}

// Each registered write appends one immutable binding while holding the Run lock.
// The display ordinal is its position within this document's lineage. Approval and
// presentation do not append source bindings. Repeated content can occur later.
export function documentVersionFields(content, gate, digest, throughRevision = Infinity) {
  if (!digest || !['UR', 'PRD', 'SD', 'TP'].includes(gate)) return {};
  const history = readSourceRevisions(content);
  if (!history.valid) return {};
  const promoted = history.receipts.findLast(row => row.source_gate === gate && row.replacement && row.revision <= throughRevision);
  const floor = promoted?.revision ?? 0;
  let versions;
  if (gate === 'UR') {
    const evidence = readEvidenceBindings(content);
    const operations = readRunOperations(content);
    if (!evidence.valid || !operations.valid) return {};
    const writes = operations.receipts.filter(row => row.effect.revision > floor && row.effect.revision <= throughRevision);
    const initial = writes.find(row => row.kind === 'run.create_from_planned');
    const included = new Set(writes.map(row => row.operation_id));
    versions = evidence.bindings.filter(row => row.step === 'ur' && included.has(row.operation_id)).map(row => row.report.digest);
    if (initial) versions.unshift(initial.effect.record.snapshot.digest);
  } else {
    const bindings = readArtefactBindings(content);
    if (!bindings.valid) return {};
    versions = bindings.receipts.filter(row => row.destination.type === gate && row.operation.revision > floor && row.operation.revision <= throughRevision).map(row => row.destination.digest);
  }
  return (versions.at(-1) ?? promoted?.replacement.source_digest) === digest
    ? { document_version: (promoted?.replacement.document_version ?? 0) + versions.length } : {};
}
