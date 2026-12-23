import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import fs, { mkdtempSync, readFileSync, writeFileSync, rmSync, cpSync, existsSync, readdirSync, statSync } from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { createLateSourceRevisionTestRun } from '../../cli/scripts/fixtures/late-source-revision.js';
import { createCoreServices } from '../lib/index.js';
import { createRunCommandService } from '../lib/control-state/run-command-service.js';
import { artefactFileDigest } from '../lib/control-state/run-seal.js';
import { resolveControlCommandTarget, canonicalJson, digest } from '../lib/control-state/approval-command-contract.js';
import { sourceRevisionQualityFacts, readSourceRevisions } from '../lib/control-state/run-source-revisions.js';
import { readPendingSourceRevisionJournal } from '../lib/control-state/run-step-transaction.js';
import { readRunState } from '../lib/control-evaluation/run-state.js';
import { presentationVersionComparison } from '../lib/control-state/run-presentation-render.js';
import { intentStages, archiveStages, archiveInFlightStages, commitStages, beforeIntent, beforeRunCommit } from './fixtures/transaction-checkpoints.js';
import { readValidatedRevisionArchive } from '../lib/control-state/run-revision-history.js';
import { canonicalInitPlan } from '../lib/resources/canonical-init-plan.js';
import { initializeCurrentControl } from './fixtures/current-init.js';
import { resolutionRecord } from '../lib/control-state/input-resolution.js';

for (const layout of ['run-folders-v1']) {
const root = mkdtempSync(join(tmpdir(), 'agdf-command-revision-'));
try {
  const cli = resolve(import.meta.dirname, '../../cli/bin/create-agdf.js');
  execFileSync('git', ['init', '-q', root]); initializeCurrentControl(root, 'en');
  const f = createLateSourceRevisionTestRun(root, cli), p = f.proposal('TP');

  const envelope = { schema_version: '1', presentation_language: 'en', working_directory: root, target_source: 'explicit_target', primary_target: root,
    target_id: resolveControlCommandTarget(root).target_id, run_id: f.runId, expected_revision_id: f.revision(), operation_id: p.input.operationId, assurance: 'cooperative_local' };
  const payload = { source_gate: 'TP', proposal: { path: p.input.evidence, digest: artefactFileDigest(root, p.input.evidence) } };
  const service = createCoreServices().command, before = readFileSync(f.state, 'utf8');
  const preview = service('agdf_revise', { ...envelope, command: { kind: 'source_revision.preview', payload } });
  assert.equal(preview.outcome, 'accepted', JSON.stringify(preview));
  assert.equal(readFileSync(f.state, 'utf8'), before);
  const input = { ...envelope, command: { kind: 'source_revision.apply', payload: { ...payload, preview_digest: preview.family_result.preview_digest, confirmation: 'Host tool allowed; no exact human confirmation' } } };
  assert.equal(service('agdf_revise', input).reason, 'confirmation_required'); assert.equal(readFileSync(f.state, 'utf8'), before);
  input.command.payload.confirmation = preview.family_result.confirmation_selector;
  const seed = root + '-seed'; cpSync(join(root, '.agdf'), seed, { recursive: true });
  try {
    const content = JSON.stringify(p.value), reference = { material_id: randomUUID(), digest: digest(content) };
    const grant = { ...reference, content, slot: 'EVIDENCE', target_id: envelope.target_id, run_id: envelope.run_id, expected_revision_id: envelope.expected_revision_id };
    const staged = createCoreServices({ observers: { materialGrants: [grant] } }).command;
    const stagedPreviewInput = { ...envelope, command: { kind: 'source_revision.preview', payload: { source_gate: 'TP', proposal: reference } } };
    const misplaced = createCoreServices({ observers: { materialGrants: [{ ...grant, slot: 'QA' }] } }).command('agdf_revise', stagedPreviewInput);
    assert.deepEqual([misplaced.outcome, misplaced.reason, misplaced.dispatch], ['rejected', 'material_binding_invalid', 'not_dispatched'],
      'A proposal staged in another slot is an input error before dispatch, never an unknown effect.');
    assert.ok(misplaced.recovery.includes('slot EVIDENCE, not QA'), 'The rejection names the required slot.');
    const stagedPreview = staged('agdf_revise', stagedPreviewInput);
    assert.equal(stagedPreview.outcome, 'accepted', JSON.stringify(stagedPreview));
    const stagedApply = { ...envelope, command: { kind: 'source_revision.apply', payload: { ...stagedPreviewInput.command.payload,
      preview_digest: stagedPreview.family_result.preview_digest, confirmation: stagedPreview.family_result.confirmation_selector } } };
    // The preview supplies the apply form with its own UUID; only proposal and confirmation remain.
    const applyForm = stagedPreview.recording_calls[0];
    assert.deepEqual(applyForm.required_inputs, ['/command/payload/proposal', '/command/payload/confirmation']);
    assert.equal(applyForm.confirmation_contract.confirmation_value, stagedPreview.family_result.confirmation_selector);
    const filled = structuredClone(applyForm.call.arguments);
    Object.assign(filled.command.payload, { proposal: reference, confirmation: stagedPreview.family_result.confirmation_selector });
    assert.deepEqual(filled.command, stagedApply.command);
    assert.equal(filled.operation_id, stagedApply.operation_id, 'Apply keeps the UUID that the proposal binds.');
    const stagedResult = staged('agdf_revise', stagedApply);
    assert.equal(stagedResult.outcome, 'accepted', JSON.stringify(stagedResult));
    assert.ok(readValidatedRevisionArchive(root, stagedResult.receipt).manifest, JSON.stringify(stagedResult));
    assert.equal(service('agdf_revise', stagedApply).outcome, 'already_applied', 'semantic material replay survives transfer loss');
    rmSync(join(root, '.agdf'), { recursive: true }); cpSync(seed, join(root, '.agdf'), { recursive: true });
    for (const stage of ['archive_intent', 'archive_file', 'run_after_rename']) {
      const program = `import {createRunCommandService} from ${JSON.stringify(new URL('../lib/control-state/run-command-service.js', import.meta.url).href)};
        createRunCommandService({materialGrants:JSON.parse(process.argv[3]),checkpoint(point){if(point===process.argv[2])process.exit(71)}})('agdf_revise',JSON.parse(process.argv[1]));`;
      const interrupted = spawnSync(process.execPath, ['--input-type=module', '-e', program, JSON.stringify(stagedApply), stage, JSON.stringify([grant])]);
      assert.equal(interrupted.status, 71, layout + '/' + stage + ': ' + interrupted.stderr + interrupted.stdout);
      let pending = readPendingSourceRevisionJournal(root, f.runId); assert.equal(resolutionRecord(pending).schema_version, 7);

      const recovery = { ...envelope, expected_revision_id: f.revision(), command: { kind: 'source_revision.recover', payload: {
        source_gate: 'TP', proposal: reference, recovery_revision_id: f.revision(), pending_digest: digest(canonicalJson(pending)) } } };
      const recovered = staged('agdf_revise', recovery);
      assert.equal(recovered.outcome, 'accepted', JSON.stringify(recovered));

      assert.equal(staged('agdf_revise', stagedApply).outcome, stage === 'run_after_rename' ? 'already_applied' : 'accepted');
      rmSync(join(root, '.agdf'), { recursive: true }); cpSync(seed, join(root, '.agdf'), { recursive: true });
    }
    for (const stage of [...intentStages, ...archiveStages, ...commitStages]) {
      const program = `import {createRunCommandService} from ${JSON.stringify(new URL('../lib/control-state/run-command-service.js', import.meta.url).href)};
        const result = createRunCommandService({checkpoint(point){if(point===process.argv[2])process.exit(71)}})('agdf_revise',JSON.parse(process.argv[1])); console.log(JSON.stringify(result));`;
      const interrupted = spawnSync(process.execPath, ['--input-type=module', '-e', program, JSON.stringify(input), stage]);
      assert.equal(interrupted.status, 71, layout + '/' + stage + ': ' + interrupted.stderr + interrupted.stdout);
      if (!beforeIntent(stage) && stage !== 'retired') {
        const pending = readPendingSourceRevisionJournal(root, f.runId);

        const recovery = { ...input, expected_revision_id: f.revision(), command: { kind: 'source_revision.recover', payload: {
          ...payload, recovery_revision_id: f.revision(), pending_digest: digest(canonicalJson(pending)),
        } } };
        if (stage === 'run_after_rename') {
          // A committed Run still needs its entire sealed history before retirement.
          const manifest = JSON.parse(readFileSync(join(root, pending.archive.path), 'utf8'));
          const snapshot = join(root, manifest.files[0].snapshot);
          const original = readFileSync(snapshot), committed = readFileSync(f.state);
          writeFileSync(snapshot, 'corrupted after the Run rename');
          assert.notEqual(service('agdf_revise', recovery).outcome, 'accepted');
          assert.deepEqual(readFileSync(f.state), committed);
          assert.deepEqual(readPendingSourceRevisionJournal(root, f.runId), pending);
          assert.equal(readFileSync(snapshot, 'utf8'), 'corrupted after the Run rename');
          writeFileSync(snapshot, original);
        }
        assert.equal(service('agdf_revise', recovery).outcome, 'accepted', stage);

      }
      if (beforeRunCommit(stage)) assert.equal(readFileSync(f.state, 'utf8'), before, stage);
      assert.equal(service('agdf_revise', input).outcome, beforeRunCommit(stage) ? 'accepted' : 'already_applied', stage);
      rmSync(join(root, '.agdf'), { recursive: true }); cpSync(seed, join(root, '.agdf'), { recursive: true });
    }
    // A worker can be terminated while one archive file exists only as a
    // temporary file or witness that the ownership index has not recorded yet.
    const interruptAt = stage => {
      const program = `import {createRunCommandService} from ${JSON.stringify(new URL('../lib/control-state/run-command-service.js', import.meta.url).href)};
        createRunCommandService({checkpoint(point){if(point===process.argv[2])process.exit(71)}})('agdf_revise',JSON.parse(process.argv[1]));`;
      const interrupted = spawnSync(process.execPath, ['--input-type=module', '-e', program, JSON.stringify(input), stage]);
      assert.equal(interrupted.status, 71, layout + '/' + stage + ': ' + interrupted.stderr + interrupted.stdout);
      const pending = readPendingSourceRevisionJournal(root, f.runId);
      const recovery = { ...input, expected_revision_id: f.revision(), command: { kind: 'source_revision.recover', payload: {
        ...payload, recovery_revision_id: f.revision(), pending_digest: digest(canonicalJson(pending)),
      } } };
      return { recovery, pending, archive: join(root, dirname(pending.archive.path)) };
    };
    const listing = dir => readdirSync(dir, { recursive: true }).map(String).sort()
      .map(name => [name, statSync(join(dir, name)).isFile() ? readFileSync(join(dir, name)).toString('base64') : 'dir']);
    for (const stage of archiveInFlightStages) {
      const { recovery, archive } = interruptAt(stage);
      assert.ok(existsSync(archive + '.pending'), stage + ' leaves the staging directory');
      const recovered = service('agdf_revise', recovery);
      assert.equal(recovered.outcome, 'accepted', stage + ': ' + JSON.stringify(recovered));
      assert.equal(existsSync(archive) || existsSync(archive + '.pending'), false, stage + ' retires the interrupted archive');
      assert.equal(readFileSync(f.state, 'utf8'), before, stage);
      assert.equal(service('agdf_revise', input).outcome, 'accepted', stage);
      rmSync(join(root, '.agdf'), { recursive: true }); cpSync(seed, join(root, '.agdf'), { recursive: true });
    }
    {
      // A failure thrown after the index records an entry keeps its temporary file
      // paired with the witness, so the in-process rollback succeeds.
      const failing = createRunCommandService({ checkpoint(point) {
        if (point === 'archive_index_after_rename') throw Error('index update interrupted');
      } });
      const failed = failing('agdf_revise', input);
      assert.notEqual(failed.outcome, 'accepted', JSON.stringify(failed));
      assert.equal(readFileSync(f.state, 'utf8'), before);
      const retried = service('agdf_revise', input);
      assert.equal(retried.outcome, 'accepted', JSON.stringify(retried));
      rmSync(join(root, '.agdf'), { recursive: true }); cpSync(seed, join(root, '.agdf'), { recursive: true });
    }
    // Interrupt recovery itself, both before the first index slot and after
    // unlinking the payload of a pair. Only a genuine rollback can resume.
    for (const [stage, target] of [
      ['archive_owner_witness_pending', 'temp'],
      ['archive_owner_witness_linked', 'temp'],
      ['archive_owner_witness_linked', 'witness'],
    ]) {
      const { recovery, pending, archive } = interruptAt(stage);
      const suffix = target === 'temp' ? 'OWNER.json.tmp-' + pending.operation_id : join('.proof', 'OWNER.json');
      const unlink = fs.unlinkSync;
      let blocked = false;
      try {
        fs.unlinkSync = path => {
          if (!blocked && path.endsWith(suffix)) {
            blocked = true;
            throw Object.assign(Error('EBUSY'), { code: 'EBUSY', syscall: 'unlink' });
          }
          return unlink(path);
        };
        syncBuiltinESMExports();
        assert.notEqual(service('agdf_revise', recovery).outcome, 'accepted');
        assert.ok(blocked, stage + '/' + target);
      } finally {
        fs.unlinkSync = unlink;
        syncBuiltinESMExports();
      }
      const retried = service('agdf_revise', recovery);
      assert.equal(retried.outcome, 'accepted', stage + '/' + target + ': ' + JSON.stringify(retried));
      assert.equal(existsSync(archive + '.pending'), false);
      assert.equal(readFileSync(f.state, 'utf8'), before);
      assert.equal(service('agdf_revise', input).outcome, 'accepted');
      rmSync(join(root, '.agdf'), { recursive: true }); cpSync(seed, join(root, '.agdf'), { recursive: true });
    }
    // The previous recovery could write an empty rollback index while the
    // OWNER pair still existed. Also exercise a short write of the next slot.
    for (const stage of ['archive_owner_index_before_rename', 'archive_index_before_rename']) {
      const { recovery, pending, archive } = interruptAt(stage);
      const index = join(archive + '.pending', '.proof', 'index.json');
      const temp = index + '.tmp-' + pending.operation_id;
      const bytes = readFileSync(temp);
      if (stage === 'archive_owner_index_before_rename') {
        fs.unlinkSync(temp);
        writeFileSync(index, JSON.stringify({ ...JSON.parse(bytes), phase: 'rollback', slots: {} }), { flag: 'wx' });
      } else {
        fs.truncateSync(temp, bytes.length - 5);
      }
      assert.equal(service('agdf_revise', recovery).outcome, 'accepted', stage);
      assert.equal(existsSync(archive + '.pending'), false);
      assert.equal(readFileSync(f.state, 'utf8'), before);
      rmSync(join(root, '.agdf'), { recursive: true }); cpSync(seed, join(root, '.agdf'), { recursive: true });
    }
    // Recovery never removes a file that the interrupted operation did not write.
    const inFlightName = pending => pending.archive.files[0];
    const changeIndex = changes => (dir, pending) => {
      const path = join(dir, '.proof', 'index.json.tmp-' + pending.operation_id);
      const index = JSON.parse(readFileSync(path, 'utf8'));
      writeFileSync(path, JSON.stringify({ ...index, ...changes }));
    };
    for (const [stage, tamper] of [
      ['archive_intent', (dir, pending) => writeFileSync(join(dir, '.proof', inFlightName(pending)), '', { flag: 'wx' })],
      ['archive_index_before_rename', changeIndex({ directory: '0:1', proof: '0:2' })],
      ['archive_index_before_rename', changeIndex({ slots: {} })],
      ['archive_index_before_rename', changeIndex({ phase: 'commit' })],
      ['archive_index_before_rename', changeIndex({ unrelated: true })],
      ['archive_index_before_rename', (dir, pending) => {
        const path = join(dir, '.proof', 'index.json.tmp-' + pending.operation_id);
        fs.unlinkSync(path);
        fs.linkSync(join(dir, '.proof', inFlightName(pending)), path);
      }],
      ['archive_witness_linked', (stageDir) => writeFileSync(join(stageDir, 'foreign.txt'), 'foreign')],
      ['archive_witness_linked', (stageDir) => writeFileSync(join(stageDir, '.proof', 'extra'), 'foreign')],
      // Temp file and witness share one inode; different bytes are no prefix of the snapshot.
      ['archive_witness_linked', (stageDir, pending) =>
        writeFileSync(join(stageDir, 'files', inFlightName(pending) + '.tmp-' + pending.operation_id), 'different bytes')],
      // The same bytes on a separate inode no longer prove the pair.
      ['archive_witness_linked', (stageDir, pending) => {
        const witness = join(stageDir, '.proof', inFlightName(pending)), bytes = readFileSync(witness);
        rmSync(witness); writeFileSync(witness, bytes);
      }],
      ['archive_index_before_rename', (stageDir, pending) =>
        writeFileSync(join(stageDir, '.proof', 'index.json.tmp-' + pending.operation_id), '{"foreign":true}')],
    ]) {
      const { recovery, pending, archive } = interruptAt(stage);
      tamper(archive + '.pending', pending);
      const kept = listing(archive + '.pending');
      assert.notEqual(service('agdf_revise', recovery).outcome, 'accepted', stage + ' with foreign content');
      assert.deepEqual(listing(archive + '.pending'), kept, stage + ' removes nothing');
      assert.equal(readFileSync(f.state, 'utf8'), before);
      rmSync(join(root, '.agdf'), { recursive: true }); cpSync(seed, join(root, '.agdf'), { recursive: true });
    }
    const code = `import {createRunCommandService} from ${JSON.stringify(new URL('../lib/control-state/run-command-service.js', import.meta.url).href)};
      createRunCommandService({checkpoint(stage){if(stage==='run_after_rename')process.exit(71)}})('agdf_revise', JSON.parse(process.argv[1]));`;
    const interrupted = spawnSync(process.execPath, ['--input-type=module', '-e', code, JSON.stringify(input)]);
    assert.equal(interrupted.status, 71, interrupted.stderr.toString());
    const pending = readPendingSourceRevisionJournal(root, f.runId);
    writeFileSync(join(root, p.input.evidence), '{"proposal_changed_after_commit":true}');
    const recovery = { ...input, expected_revision_id: f.revision(), command: { kind: 'source_revision.recover', payload: {
      ...payload, recovery_revision_id: f.revision(), pending_digest: digest(canonicalJson(pending)),
    } } };
    const recovered = service('agdf_revise', recovery);
    assert.equal(recovered.outcome, 'accepted', JSON.stringify(recovered));
    assert.equal(recovered.family_result.status, 'completed');
    assert.equal(service('agdf_revise', input).outcome, 'already_applied');
  } finally {
    rmSync(join(root, '.agdf'), { recursive: true }); cpSync(seed, join(root, '.agdf'), { recursive: true }); rmSync(seed, { recursive: true });
  }
  const result = service('agdf_revise', input);
  assert.equal(result.outcome, 'accepted', JSON.stringify(result));
  assert.equal(resolutionRecord(result.receipt).schema_version, '4'); assert.equal(result.receipt.command_digest, result.request_digest);
  const after = readFileSync(f.state, 'utf8');
  writeFileSync(join(root, p.input.evidence), '{"changed_after_historical_effect":true}');
  assert.equal(service('agdf_revise', input).outcome, 'already_applied', 'historical replay does not reinterpret mutable proposal bytes');
  assert.equal(readFileSync(f.state, 'utf8'), after);
  assert.equal(service('agdf_revise', { ...input, command: { kind: input.command.kind, payload: { ...input.command.payload, confirmation: input.command.payload.confirmation+' changed' } } }).reason, 'operation_payload_conflict');
  assert.equal(readSourceRevisions(after).receipts.length, 1);
  const comparison = presentationVersionComparison(root, readRunState(root, { runId: f.runId }), 'TP', artefactFileDigest(root, f.prefix + 'TP.md'));
  assert.equal(comparison.state, 'available'); assert.equal(comparison.unchanged, true);
  assert.equal(comparison.previous_text, readFileSync(f.file('TP.md'), 'utf8'));
  const receipt = readSourceRevisions(after).receipts[0], archive = readValidatedRevisionArchive(root, receipt);
  const captured = archive.manifest.files.find(row => row.path === f.prefix + 'TP.md');
  writeFileSync(join(root, captured.snapshot), 'Damaged previous version');
  assert.equal(presentationVersionComparison(root, readRunState(root, { runId: f.runId }), 'TP', comparison.current_digest).state, 'unavailable');
  console.log('Shared revision preview, exact confirmation boundary, original receipt/archive and immutable historical request replay passed (synthetic only).');
} finally { rmSync(root, { recursive: true, force: true }); }
}
