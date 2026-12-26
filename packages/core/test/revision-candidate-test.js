import assert from 'node:assert/strict';
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { after, test } from 'node:test';
import { createHash, randomUUID } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createExpandedSourceRevisionFixture } from '../../cli/scripts/fixtures/expanded-source-revision.js';
import { withSyntheticQaContent } from './fixtures/decision-content.js';
import { createPresentationDelivery } from '../lib/control-state/presentation-delivery.js';
import { createRunCommandService } from '../lib/control-state/run-command-service.js';
import { createRunMaterialStore } from '../lib/control-state/run-material.js';
import { observeDecisionContent } from '../lib/control-evaluation/decision-content-readiness.js';
import { readArtefactHeading } from '../lib/control-evaluation/run-state.js';
import { readSourceRevisions } from '../lib/control-state/run-source-revisions.js';
import { revisionHeading } from '../lib/control-state/revision-presentation.js';
import { validateRevisionHistory } from '../lib/control-state/run-revision-history.js';
import { runSealState } from '../lib/control-state/run-seal.js';

// One Run in the build phase, in which each approved document is revised once
// more. Every test starts from the same stored state.
const PHASE = 'CD+Tests', GATES = ['UR', 'PRD', 'SD', 'TP'], MARK = String.fromCharCode(0xfeff);
const root = fs.mkdtempSync(join(tmpdir(), 'agdf-revision-candidate-')), seeds = fs.mkdtempSync(join(tmpdir(), 'agdf-revision-candidate-seeds-'));
after(() => { for (const path of [root, seeds]) fs.rmSync(path, { recursive: true, force: true }); });
const cli = resolve(import.meta.dirname, '../../cli/bin/create-agdf.js');
execFileSync('git', ['init', '-q', root]);
execFileSync(process.execPath, [cli, 'init', '--dir', root, '--language', 'en']);
const run = createExpandedSourceRevisionFixture(root, cli, seeds);
const presentations = () => join(root, '.agdf/control/runs', run.f.runId, 'control/presentations');
const approved = gate => run.read(run.state().artefacts.get(gate).path);
const runText = () => fs.readFileSync(run.f.state, 'utf8');
const sectionBeforeSummary = (gate, text) => approved(gate).replace('## AGDF Approval Summary', () => text + '\n\n## AGDF Approval Summary');
const edited = gate => sectionBeforeSummary(gate, '## Revision Note\nThe revised version adds this note.');

const stores = new Set();
after(() => { for (const store of stores) store.close(); });
function transfer(files, { parts = false, language = 'en' } = {}) {
  const store = createRunMaterialStore();
  stores.add(store);
  const call = payload => {
    const result = store.stage({ ...run.envelope(), presentation_language: language, command: { kind: 'material.stage', payload } });
    assert.equal(result.outcome, 'accepted', JSON.stringify(result));
    return result.family_result;
  };
  let staged;
  if (parts) {
    const bytes = files.map(file => Buffer.from(file.content));
    const { transfer_id } = call({ action: 'begin', files: files.map(({ slot }, index) => ({ slot, bytes: bytes[index].length })) });
    bytes.forEach((data, file) => { for (let offset = 0; offset < data.length; offset += 900)
      call({ action: 'append', transfer_id, file, offset, data: data.subarray(offset, offset + 900).toString('base64') }); });
    staged = call({ action: 'seal', transfer_id });
  } else staged = call({ action: 'put', files });
  return { store, references: staged.files.map(file => file.reference) };
}
const send = (store, tool, input, options = {}) => createRunCommandService({ ...options, materialGrants: store.grants(input) })(tool, input);

// Preview of one revised document that keeps the earlier analyses, so no renewed
// analysis is needed before the decision. A UR always renews them afterwards.
function preview(gate, document, { language = 'en', mark = '', parts = false } = {}) {
  const { p } = run.prepare(gate);
  if (gate !== 'UR') for (const row of p.value.impact_assessment.analyses) row.disposition = 'retain';
  if (gate !== 'UR') for (const row of p.value.quality_assessment) if (['Brownfield Review', 'UX Intent Definition'].includes(row.record.type)) row.disposition = 'retain';
  const { store, references: [impact, candidate] } = transfer([{ slot: 'EVIDENCE', content: mark + JSON.stringify(p.value) },
    { slot: gate, content: document }], { language, parts });
  const input = { ...run.envelope(), presentation_language: language, operation_id: p.input.operationId,
    command: { kind: 'source_revision.preview', payload: { source_gate: gate, proposal: { impact, candidate } } } };
  return { store, result: send(store, 'agdf_revise', input) };
}
function offer(gate, document, options = {}) {
  const { store, result } = preview(gate, document, options);
  assert.equal(result.outcome, 'accepted', JSON.stringify(result));
  const call = result.next_calls[0];
  assert.equal(call.arguments.command.kind, 'presentation.prepare', JSON.stringify(result.family_result.next_action));
  return { call, prepare: serviceOptions => send(store, call.tool, call.arguments, serviceOptions) };
}
function prepared(gate, document, options) {
  const { call, prepare } = offer(gate, document, options), result = prepare();
  assert.equal(result.outcome, 'accepted', JSON.stringify(result));
  return { gate, call, result, record: result.family_result, id: result.family_result.presentation_id };
}
async function deliver({ call, result }) {
  const delivery = createPresentationDelivery(), pages = [];
  delivery.remember(call.arguments, result);
  for (let next = result.next_calls[0]; next; next = pages.at(-1).answer.next_calls[0]) {
    const answer = await delivery.deliver(next.arguments);
    assert.equal(answer.outcome, 'accepted', JSON.stringify(answer));
    pages.push({ input: next.arguments, answer, ...answer.presentation_delivery });
  }
  return { delivery, pages };
}
const approval = ({ gate, id }, response = 'Approval: ' + gate) => ({ ...run.envelope(),
  command: { kind: 'approval.record', payload: { gate, presentation_id: id, response } } });
const approve = input => run.service('agdf_approve', input);
const recoveryOf = result => result.recovery ?? result.family_result.recovery;

const longSections = ['## Long Examples', '',
  '```js', ...Array.from({ length: 260 }, (_, index) => `- const entry${index} = "value ${index}"; // no list item`), '```', '',
  '| Row | Value |', '|---|---|', ...Array.from({ length: 420 }, (_, index) => `| ${index} | Ä value ${index} |`), '',
  '> ~~~~ text', ...Array.from({ length: 300 }, (_, index) => `> quoted line ${index}`), '> ~~~~'].join('\n');

test('the last page names the exact approval reply for every document and language', async () => {
  run.restore(PHASE);
  const before = runText();
  for (const gate of GATES) for (const [language, question, hint] of [
    ['de', 'Diese Fassung freigeben oder weiter bearbeiten?', 'Freigeben kannst du diese Fassung im Chat mit Approval: ' + gate + '.'],
    ['en', 'Approve this version or continue editing?', 'Approve this version in Chat with Approval: ' + gate + '.'],
  ]) {
    const { delivery, pages } = await deliver(prepared(gate, edited(gate), { language }));
    const [last, ...earlier] = pages.toReversed();
    assert.ok(last.complete && last.text.endsWith(hint), last.text.slice(-300));
    assert.ok(last.text.includes('\n\n' + question + '\n\n'));
    for (const page of earlier) assert.ok(!page.complete && !page.text.includes(question) && !page.text.includes(hint));
    delivery.close();
  }
  assert.equal(runText(), before, 'Showing a version decides nothing');
});

test('every page is readable on its own and unchanged in content', async () => {
  run.restore(PHASE);
  const version = prepared('SD', sectionBeforeSummary('SD', longSections));
  const { delivery, pages } = await deliver(version);
  assert.ok(pages.length > 4, 'The document needs several pages: ' + pages.length);
  const stored = fs.readFileSync(join(presentations(), version.id + '.document'));
  let offset = 0, code = 0, tables = 0, quotes = 0;
  for (const page of pages) {
    assert.equal(page.page_start, offset, 'Pages follow each other without gap or overlap');
    const part = stored.subarray(page.page_start, page.page_end).toString();
    assert.ok(page.text.includes(part), 'A page holds its part of the document unchanged');
    const added = page.text.slice(0, page.text.indexOf(part)), rest = page.text.slice(added.length + part.length);
    if (/^- const entry/u.test(part)) { code++; assert.equal(added, '```js\n'); }
    if (/^\| \d+ \| Ä/u.test(part)) { tables++; assert.equal(added, '| Row | Value |\n|---|---|\n'); }
    if (/^> quoted/u.test(part)) { quotes++; assert.equal(added, '> ~~~~text\n'); }
    if (!page.complete) assert.ok(['', '```', '> ~~~~'].includes(rest), JSON.stringify(rest));
    // An odd number of fence lines would leave the end of the page inside a code block.
    assert.equal(page.text.match(/^(?:> )?(?:```|~~~~)/gmu)?.length % 2 || 0, 0, 'Every opened code block is closed on its page');
    offset = page.page_end;
  }
  assert.equal(offset, stored.length);
  assert.ok(code && tables && quotes, JSON.stringify({ code, tables, quotes }));
  delivery.close();
});

test('an unchanged repetition returns the stored page, also the last one', async () => {
  run.restore(PHASE);
  const version = prepared('SD', sectionBeforeSummary('SD', longSections));
  const { delivery, pages } = await deliver(version);
  for (const page of [pages[0], pages[2], pages.at(-1)]) {
    const again = await delivery.deliver(page.input);
    assert.equal(again.presentation_delivery.text, page.text, 'An unchanged repetition returns the page again');
    assert.deepEqual(again, page.answer);
  }
  assert.ok(pages.at(-1).answer.approval_call, 'The last page still offers the approval form');
  assert.ok(!pages[0].answer.approval_call);
  const change = (page, payload) => ({ ...page.input, command: { ...page.input.command, payload: { ...page.input.command.payload, ...payload } } });
  assert.equal((await delivery.deliver(change(pages.at(-1), { route: 'fallback' }))).reason, 'operation_payload_conflict');
  assert.equal((await delivery.deliver(change(pages[1], { route: 'fallback' }))).reason, 'presentation_page_already_delivered');
  const other = await delivery.deliver({ ...pages.at(-1).input, operation_id: randomUUID() });
  assert.equal(other.presentation_delivery.text, '');
  assert.equal(other.presentation_delivery.historical_delivery, true, 'A new request after the end repeats nothing');
  assert.equal(approve(approval(version)).outcome, 'accepted');
  assert.equal((await delivery.deliver(pages.at(-1).input)).reason, 'presentation_binding_changed', 'An outdated version is not shown again');
  delivery.close();
});

test('an open code block of the document does not swallow the effects of approval', async () => {
  run.restore(PHASE);
  const { delivery, pages } = await deliver(prepared('TP', edited('TP') + '\n```text\nThis block is never closed.'));
  const text = pages.map(page => page.text).join('');
  assert.ok(text.includes('This block is never closed.\n```\n\n## Changes\n'), text.slice(-1500));
  delivery.close();
});

test('a refused version names the section and field that is missing', () => {
  run.restore(PHASE);
  const heading = 'AGDF Approval Summary (de; source=en)';
  for (const gate of ['SD', 'TP']) {
    const [body, summary] = approved(gate).split('## ' + heading);
    for (const [document, reason] of [
      [body, 'approval_summary_locale_missing'],
      [body + '## ' + heading + '\n', 'approval_summary_locale_missing'],
      [body + '## ' + heading + summary.replace(/\.$/mu, ' …'), 'approval_summary_truncated_or_overlong'],
    ]) {
      const result = offer(gate, document, { language: 'de' }).prepare();
      assert.equal(result.outcome, 'rejected', JSON.stringify(result));
      assert.equal(result.reason, 'revision_candidate_not_ready');
      const recovery = recoveryOf(result);
      assert.ok(recovery?.includes(heading) && recovery.includes('documents/' + gate + '.md'), JSON.stringify(result));
      assert.ok(recovery.includes(reason), recovery);
      assert.ok(recovery.startsWith('Vorgeschlagene Fassung · ' + gate + '\n'), 'The approved document itself needs no correction: ' + recovery);
    }
  }
});

test('damaged presentation records block neither a new version nor its approval', async () => {
  const sha = text => 'sha256:' + createHash('sha256').update(text).digest('hex');
  run.restore(PHASE);
  const first = prepared('SD', edited('SD'));
  assert.equal(first.record.document_version, 2);
  const file = join(presentations(), first.id + '.json'), intact = fs.readFileSync(file, 'utf8');
  const unbound = JSON.parse(intact);
  delete unbound.record.presentation_digest;
  unbound.digest = sha(JSON.stringify(unbound.record));
  let expected = 2;
  for (const [name, content] of [['empty', ''], ['cut off', intact.slice(0, 400)], ['not an object', 'null'], ['without digest', '{"record":{}}'],
    ['invalid structure', JSON.stringify(unbound)]]) {
    fs.writeFileSync(file, content);
    const next = prepared('SD', edited('SD') + '\n<!-- ' + name + ' -->\n');
    assert.equal(next.record.document_version, ++expected, name + ': the number of the damaged version is not given out again');
  }
  // Another document keeps its own numbers.
  assert.equal(prepared('TP', edited('TP')).record.document_version, 2);
  // Remains without a stored document, as an interrupted ordinary card leaves them.
  fs.writeFileSync(join(presentations(), randomUUID() + '.json'), '');
  const last = prepared('SD', edited('SD') + '\nFinal wording.\n');
  assert.equal(last.record.document_version, expected + 1);
  const { delivery } = await deliver(last);
  const accepted = approve(approval(last));
  assert.equal(accepted.outcome, 'accepted', JSON.stringify(accepted));
  assert.equal(accepted.family_result.document_version, expected + 1);
  assert.equal(runSealState(root, runText()).status, 'valid');
  assert.equal(validateRevisionHistory(root, readSourceRevisions(run.state().content).receipts.at(-1)), true);
  assert.equal(fs.readFileSync(file, 'utf8'), JSON.stringify(unbound), 'Nothing damaged is repaired or removed');
  delivery.close();
});

test('returning to older content after a damaged record keeps the higher number reserved', async () => {
  run.restore(PHASE);
  const first = prepared('SD', edited('SD'));
  (await deliver(first)).delivery.close();
  const later = prepared('SD', edited('SD') + '\nLater version.\n');
  (await deliver(later)).delivery.close();
  fs.writeFileSync(join(presentations(), later.id + '.json'), '');
  const restored = prepared('SD', edited('SD'));
  const { delivery, pages } = await deliver(restored);
  delivery.close();
  assert.deepEqual([first, later, restored].map(item => item.record.document_version), [2, 3, 4]);
  assert.match(pages[0].text, /^# SD · Version 4\n/u);
  const repeated = prepared('SD', edited('SD'));
  assert.equal(repeated.record.document_version, 4);
  (await deliver(repeated)).delivery.close();
  const command = approval(repeated);
  const result = approve(command);
  assert.equal(result.outcome, 'accepted', JSON.stringify(result));
  assert.equal(result.family_result.document_version, 4);
  const history = readSourceRevisions(runText());
  assert.equal(history.valid, true);
  const receipts = history.receipts.filter(row => row.replacement?.approval_id === command.operation_id);
  assert.equal(receipts.length, 1);
  assert.equal(receipts[0].replacement.presentation_id, repeated.id);
  assert.equal(receipts[0].replacement.document_version, 4);
  assert.equal(runSealState(root, runText()).status, 'valid');
});

// Every way to lose the record of a shown version while some of its files remain.
const stored = (item, kind) => join(presentations(), item.id + '.' + kind);
const LOSSES = {
  'record deleted': item => fs.rmSync(stored(item, 'json')),
  'record and document deleted': item => { for (const kind of ['json', 'document']) fs.rmSync(stored(item, kind)); },
  'record emptied, document deleted': item => { fs.writeFileSync(stored(item, 'json'), ''); fs.rmSync(stored(item, 'document')); },
  'record and document emptied': item => { for (const kind of ['json', 'document']) fs.writeFileSync(stored(item, kind), ''); },
  'only the proposal left': item => { for (const kind of ['json', 'document', 'chat']) fs.rmSync(stored(item, kind)); },
  'only the delivery mark left': item => { for (const kind of ['json', 'document', 'candidate']) fs.rmSync(stored(item, kind)); },
  'unbound record, damaged proposal, no document': item => { fs.writeFileSync(stored(item, 'json'), '{"record":{}}');
    fs.writeFileSync(stored(item, 'candidate'), '{'); fs.rmSync(stored(item, 'document')); },
};
for (const [loss, lose] of Object.entries(LOSSES)) test('the number of a shown version stays reserved: ' + loss, async () => {
  const show = async item => { const { delivery, pages } = await deliver(item); delivery.close(); return pages[0].text.split('\n')[0]; };
  for (const next of ['\nNew content.\n', '']) {
    run.restore(PHASE);
    assert.equal(await show(prepared('SD', edited('SD'))), '# SD · Version 2');
    const lost = prepared('SD', edited('SD') + '\nLater version.\n');
    assert.equal(await show(lost), '# SD · Version 3');
    lose(lost);
    const left = fs.readdirSync(presentations()).filter(name => name.startsWith(lost.id)).sort();
    // An empty addition returns to the content of version 2.
    const following = prepared('SD', edited('SD') + next);
    assert.equal(await show(following), '# SD · Version 4');
    const repeated = prepared('SD', edited('SD') + next);
    assert.equal(await show(repeated), '# SD · Version 4');
    // One loss is skipped once, not again at every following version.
    if (next) assert.equal(prepared('SD', edited('SD') + '\nFurther content.\n').record.document_version, 5);
    else {
      const command = approval(repeated), result = approve(command);
      assert.equal(result.outcome, 'accepted', JSON.stringify(result));
      const history = readSourceRevisions(runText());
      assert.equal(history.valid, true);
      assert.deepEqual(history.receipts.filter(row => row.replacement?.approval_id === command.operation_id)
        .map(row => [row.replacement.presentation_id, row.replacement.document_version]), [[repeated.id, 4]]);
      assert.equal(runSealState(root, runText()).status, 'valid');
    }
    assert.deepEqual(fs.readdirSync(presentations()).filter(name => name.startsWith(lost.id)).sort(), left, 'Nothing lost is restored or removed');
  }
});

test('several lost versions are all skipped, also after a skipped number', () => {
  run.restore(PHASE);
  const version = text => prepared('SD', edited('SD') + '\n' + text + '\n'), lose = LOSSES['record and document deleted'];
  assert.equal(version('A').record.document_version, 2);
  const lost = [version('B'), version('C')];
  assert.deepEqual(lost.map(item => item.record.document_version), [3, 4]);
  lost.forEach(lose);
  const next = version('D');
  assert.equal(next.record.document_version, 5);
  lose(next);
  assert.equal(version('E').record.document_version, 6);
  assert.equal(version('F').record.document_version, 7);
});

test('a remaining revision heading ends at a line break or EOF, never inside another field', () => {
  for (const ending of ['', ' ', '\r', '\n', ' \t\r\nbody']) {
    assert.deepEqual(revisionHeading('# SD · Fassung 13' + ending), { gate: 'SD', document_version: 13 });
  }
  for (const value of ['0', '01', '1234567', '3.2', '3 text', '']) {
    assert.equal(revisionHeading('# SD · Version ' + value), null);
  }
});

test('later loss of a surviving heading cannot free a number allocated across earlier losses', async () => {
  const show = async text => {
    const item = prepared('SD', edited('SD') + '\n' + text + '\n');
    const { pages, delivery } = await deliver(item);
    delivery.close();
    assert.equal(pages[0].text.split('\n')[0], '# SD · Version ' + item.record.document_version);
    return item;
  };
  for (const variant of ['return', 'new', 'truncated', 'delayed', 'heading', 'heading-only']) {
    const keepFirst = variant !== 'new';
    const delayed = variant === 'delayed' || variant === 'heading';
    run.restore(PHASE);
    if (keepFirst) await show('A');
    const b = await show('B'), c = await show('C');
    if (variant === 'heading' || variant === 'heading-only') {
      for (const kind of ['json', 'candidate', 'chat']) fs.unlinkSync(stored(b, kind));
      const path = stored(b, 'document'), heading = '# SD · Version 3';
      fs.truncateSync(path, variant === 'heading-only' ? Buffer.byteLength(heading) : fs.statSync(path).size - 17);
      assert.equal(fs.readFileSync(path, 'utf8').split('\n')[0], heading);
    } else if (variant === 'truncated' || variant === 'delayed') {
      // The last B file now looks newer than C, but still identifies a revision.
      for (const kind of ['document', 'candidate', 'chat']) fs.unlinkSync(stored(b, kind));
      const path = stored(b, 'json'), original = fs.readFileSync(path, 'utf8');
      const cut = original.slice(0, original.indexOf('"candidate_revision"') + 40);
      assert.match(cut, /"candidate_revision"/u);
      assert.doesNotMatch(cut, /"document_version"/u);
      fs.writeFileSync(path, cut);
    } else LOSSES['record and document deleted'](b);
    if (!delayed) LOSSES['record deleted'](c);
    const d = await show('D');
    assert.ok(d.record.document_version > c.record.document_version);
    if (delayed) LOSSES['record deleted'](c);
    fs.unlinkSync(stored(c, 'document'));
    LOSSES['record and document deleted'](d);
    for (const item of variant === 'return' || variant === 'new' ? [b, c, d] : [c, d]) {
      assert.equal(JSON.parse(fs.readFileSync(stored(item, 'candidate'), 'utf8')).sourceGate, 'SD');
      assert.equal(JSON.parse(fs.readFileSync(stored(item, 'chat'), 'utf8')).presentation_id, item.id);
    }
    const text = keepFirst ? 'A' : 'E';
    const next = await show(text), version = next.record.document_version;
    assert.ok(version > d.record.document_version, 'a different proposal needs a fresh number');
    const repeat = await show(text);
    assert.equal(repeat.record.document_version, version);
    const command = approval(repeat);
    assert.equal(approve(command).outcome, 'accepted');
    const history = readSourceRevisions(runText());
    assert.equal(history.valid, true);
    assert.deepEqual(history.receipts.filter(row => row.replacement?.approval_id === command.operation_id)
      .map(row => [row.replacement.presentation_id, row.replacement.document_version]), [[repeat.id, version]]);
    assert.equal(runSealState(root, runText()).status, 'valid');
    assert.equal((await show('F')).record.document_version, version + 1);
  }
});

test('a lost first version is skipped and other documents keep their numbers', () => {
  run.restore(PHASE);
  const lost = prepared('SD', edited('SD'));
  assert.equal(lost.record.document_version, 2);
  LOSSES['record and document deleted'](lost);
  assert.equal(prepared('TP', edited('TP')).record.document_version, 2);
  assert.equal(prepared('SD', edited('SD')).record.document_version, 3);
  assert.equal(prepared('SD', edited('SD') + '\nLater version.\n').record.document_version, 4);
});

test('a number left free by a completely deleted version hides no other loss', () => {
  const version = text => prepared('SD', edited('SD') + '\n' + text + '\n'), number = item => item.record.document_version;
  const erase = item => fs.readdirSync(presentations()).filter(name => name.startsWith(item.id)).forEach(name => fs.rmSync(join(presentations(), name)));
  const lose = LOSSES['record and document deleted'];
  run.restore(PHASE);
  const [first, , third] = [version('A'), version('B'), version('C')];
  assert.equal(number(third), 4);
  erase(first); lose(third);
  assert.equal(number(version('D')), 5);
  assert.equal(number(version('E')), 6);
  run.restore(PHASE);
  version('A');
  const second = version('B'); lose(second);
  assert.equal(number(version('C')), 4);
  erase(second);
  const fourth = version('D');
  assert.equal(number(fourth), 5);
  lose(fourth);
  assert.equal(number(version('E')), 6);
});

test('a number that a damaged file still states stays reserved', () => {
  const version = text => prepared('SD', edited('SD') + '\n' + text + '\n'), number = item => item.record.document_version;
  const alone = item => { for (const kind of ['document', 'candidate', 'chat']) fs.rmSync(stored(item, kind), { force: true }); };
  const change = edit => item => { alone(item); fs.writeFileSync(stored(item, 'json'), edit(fs.readFileSync(stored(item, 'json'), 'utf8'))); };
  // Nothing remains of version 3, so only the stated number leads to 5.
  for (const damage of [change(text => text.replace(/"digest": "sha256:./u, '$&0')), change(text => text.slice(0, -20)),
    item => fs.rmSync(stored(item, 'json'))]) {
    run.restore(PHASE);
    version('A');
    const second = version('B'), third = version('C');
    assert.equal(number(third), 4);
    for (const kind of ['json', 'document', 'candidate', 'chat']) fs.rmSync(stored(second, kind), { force: true });
    damage(third);
    assert.equal(prepared('TP', edited('TP')).record.document_version, 2);
    assert.equal(number(version('D')), 5);
    assert.equal(number(version('E')), 6);
  }
});

test('a wrong statement in a damaged file never frees a shown number', () => {
  const version = text => prepared('SD', edited('SD') + '\n' + text + '\n'), number = item => item.record.document_version;
  const record = item => fs.readFileSync(stored(item, 'json'), 'utf8');
  const alone = item => { for (const kind of ['document', 'candidate', 'chat']) fs.rmSync(stored(item, kind), { force: true }); };
  // The gate is unreadable, the stated number is too low, or another record took its place.
  for (const damage of [(first, item) => record(item).replace('"gate": "SD"', '"gate": "SX"'),
    (first, item) => record(item).replace('"document_version": 3', '"document_version": 2'), first => record(first)]) {
    run.restore(PHASE);
    const first = version('A'), lost = version('B');
    assert.equal(number(lost), 3);
    const text = damage(first, lost);
    assert.notEqual(text, record(lost));
    alone(lost); fs.writeFileSync(stored(lost, 'json'), text);
    assert.equal(number(version('C')), 4);
    assert.equal(number(version('D')), 5);
  }
  // A record that no longer states its number still shows that a version was lost.
  for (const damage of [text => text.slice(0, text.indexOf('"candidate_revision"') + 40),
    text => text.slice(0, text.indexOf('"document_version": 3') + 21), text => text.replace('"document_version": 3', '"document_version": x')]) {
    run.restore(PHASE);
    version('A');
    const lost = version('B'), text = record(lost);
    alone(lost); fs.writeFileSync(stored(lost, 'json'), damage(text));
    assert.equal(prepared('TP', edited('TP')).record.document_version, 2);
    assert.equal(number(version('C')), 4);
    assert.equal(number(version('D')), 5);
  }
  // Two damaged records that state the same number are still two versions.
  run.restore(PHASE);
  version('A');
  const pair = [version('B'), version('C')], same = record(pair[0]).slice(0, -20);
  for (const item of pair) { alone(item); fs.writeFileSync(stored(item, 'json'), same); }
  assert.equal(number(version('D')), 5);
  // The document alone still names its version after a change of its encoding.
  for (const change of [text => text.replaceAll('\n', '\r\n'), text => String.fromCharCode(0xFEFF) + text]) {
    run.restore(PHASE);
    version('A');
    const lost = version('B'), text = fs.readFileSync(stored(lost, 'document'), 'utf8');
    for (const kind of ['json', 'candidate', 'chat']) fs.rmSync(stored(lost, kind), { force: true });
    fs.writeFileSync(stored(lost, 'document'), change(text));
    assert.equal(number(version('C')), 4);
  }
  // An intact document names its version, whatever the damaged record states.
  run.restore(PHASE);
  version('A');
  const kept = version('B');
  fs.writeFileSync(stored(kept, 'json'), record(kept).replace('"document_version": 3', '"document_version": 999'));
  assert.equal(number(version('C')), 4);
});

test('a later change to a remaining file does not skip a covered number again', () => {
  run.restore(PHASE);
  const version = text => prepared('SD', edited('SD') + '\n' + text + '\n');
  const lost = version('A'); LOSSES['record emptied, document deleted'](lost);
  assert.equal(version('B').record.document_version, 3);
  const later = new Date(Date.now() + 60000);
  fs.utimesSync(stored(lost, 'json'), later, later);
  assert.equal(version('C').record.document_version, 4);
});

test('one lost version is not skipped again after each approval', async () => {
  run.restore(PHASE);
  LOSSES['record and document deleted'](prepared('SD', edited('SD') + '\nLost.\n'));
  const numbers = [];
  for (const text of ['One', 'Two', 'Three']) {
    const item = prepared('SD', edited('SD') + '\n' + text + '\n');
    const { delivery } = await deliver(item); delivery.close();
    const result = approve(approval(item));
    assert.equal(result.outcome, 'accepted', JSON.stringify(result));
    numbers.push(item.record.document_version);
  }
  assert.deepEqual(numbers, [3, 4, 5]);
});

test('files restored with a later time cost one number at most', () => {
  run.restore(PHASE);
  const version = text => prepared('SD', edited('SD') + '\n' + text + '\n');
  const lost = version('A'); LOSSES['record and document deleted'](lost);
  assert.equal(version('B').record.document_version, 3);
  // A fresh copy of the repository gives every file the time of the copy.
  const copied = new Date();
  fs.readdirSync(presentations()).forEach(name => fs.utimesSync(join(presentations(), name), copied, copied));
  assert.equal(version('C').record.document_version, 5);
  assert.equal(version('D').record.document_version, 6);
});

test('two readable versions with the same place are still refused', () => {
  run.restore(PHASE);
  const first = prepared('SD', edited('SD'));
  const envelope = JSON.parse(fs.readFileSync(join(presentations(), first.id + '.json'), 'utf8')), id = randomUUID();
  envelope.record.presentation_id = id;
  envelope.record.operation_id = id;
  envelope.digest = 'sha256:' + createHash('sha256').update(JSON.stringify(envelope.record)).digest('hex');
  fs.writeFileSync(join(presentations(), id + '.json'), JSON.stringify(envelope));
  const result = offer('SD', edited('SD') + '\nLater wording.\n').prepare();
  assert.equal(result.outcome, 'rejected', JSON.stringify(result));
  assert.equal(result.reason, 'presentation_binding_invalid');
});

test('an interruption never leaves a part of a presentation record', () => {
  run.restore(PHASE);
  const { store, result } = preview('SD', edited('SD')), call = result.next_calls[0];
  const worker = `import { createRunCommandService } from ${JSON.stringify(new URL('../lib/control-state/run-command-service.js', import.meta.url).href)};
    const [input, materialGrants] = JSON.parse(process.argv[1]);
    createRunCommandService({ materialGrants, checkpoint(stage) { if (stage === 'presentation_record_temp_written') process.exit(71); } })('agdf_prepare', input);`;
  const interrupted = spawnSync(process.execPath, ['--input-type=module', '-e', worker, JSON.stringify([call.arguments, store.grants(call.arguments)])], { encoding: 'utf8' });
  assert.equal(interrupted.status, 71, interrupted.stdout + interrupted.stderr);
  const names = fs.readdirSync(presentations());
  assert.ok(names.some(name => name.includes('.json.tmp-')), names.join(', '));
  for (const name of names.filter(name => name.endsWith('.json'))) JSON.parse(fs.readFileSync(join(presentations(), name), 'utf8'));
  assert.ok(prepared('SD', edited('SD')).record.document_version >= 2);
  assert.ok(prepared('TP', edited('TP')).record.document_version === 2);
});

// Every reader imports the file functions by name, so the failure is published
// to the modules the same way that Node publishes its own functions. Without a
// position every matching call fails.
function withFailure(names, matches, work, position = null) {
  const original = Object.fromEntries(names.map(name => [name, fs[name]]));
  let failures = 0, calls = 0;
  for (const name of names) fs[name] = (path, ...rest) => {
    if (typeof path === 'string' && matches(path.replaceAll('\\', '/')) && (++calls === position || position === null)) {
      failures++;
      throw Object.assign(Error(`EBUSY: resource busy or locked, open '${path}'`), { code: 'EBUSY', errno: -4082, syscall: 'open', path });
    }
    return original[name](path, ...rest);
  };
  syncBuiltinESMExports();
  try { return work(); }
  finally { Object.assign(fs, original); syncBuiltinESMExports(); assert.ok(failures, 'The failure was reached: ' + names); }
}

test('a failed read of an earlier version is reported and changes nothing', () => {
  run.restore(PHASE);
  const earlier = prepared('SD', edited('SD')), next = offer('SD', edited('SD') + '\nLater wording.\n');
  const before = [runText(), fs.readdirSync(presentations()).sort().join()];
  const failed = withFailure(['openSync', 'readFileSync'], path => path.endsWith(earlier.id + '.json'), () => next.prepare());
  assert.notEqual(failed.outcome, 'accepted', JSON.stringify(failed));
  assert.deepEqual([runText(), fs.readdirSync(presentations()).sort().join()], before);
  assert.equal(next.prepare().family_result.document_version, 3);
});

test('a refused approval keeps its reason and names the next step', async () => {
  run.restore(PHASE);
  const version = prepared('SD', edited('SD'));
  const undelivered = approve(approval(version));
  assert.equal(undelivered.outcome, 'rejected');
  assert.ok(recoveryOf(undelivered)?.includes('Approval: SD'), JSON.stringify(undelivered));
  const { delivery } = await deliver(version);
  const wrong = approve(approval(version, 'Freigeben'));
  assert.equal(wrong.outcome, 'rejected');
  assert.equal(wrong.reason, 'wrong_or_non_approval_response');
  assert.ok(recoveryOf(wrong)?.includes('Approval: SD'), JSON.stringify(wrong));
  const input = approval(version);
  // Changed material and a version that a newer one has replaced stay refusals.
  const material = join(presentations(), version.id + '.candidate'), text = fs.readFileSync(material);
  fs.writeFileSync(material, text.toString().replace('adds this note', 'adds another note'));
  const changed = approve(input);
  fs.writeFileSync(material, text);
  const newer = join(seeds, 'before-newer');
  fs.cpSync(join(root, '.agdf'), newer, { recursive: true });
  const replacement = prepared('SD', edited('SD') + '\nLater wording.\n');
  await deliver(replacement).then(shown => shown.delivery.close());
  const outdated = approve(input);
  fs.rmSync(join(root, '.agdf'), { recursive: true });
  fs.cpSync(newer, join(root, '.agdf'), { recursive: true });
  for (const refused of [changed, outdated]) {
    assert.equal(refused.outcome, 'rejected', JSON.stringify(refused));
    assert.equal(refused.family_result.outcome, 'rejected', JSON.stringify(refused));
    assert.match(refused.reason, /^[A-Za-z][A-Za-z0-9_]*$/u);
    assert.ok(recoveryOf(refused)?.includes('Approval: SD'), JSON.stringify(refused));
  }
  delivery.close();
});

test('a temporary file error during approval can be repeated with the same command', async () => {
  run.restore(PHASE);
  const version = prepared('SD', edited('SD')), base = run.state().artefacts;
  const { delivery } = await deliver(version);
  const input = approval(version), before = runText();
  for (const [name, functions, target] of [
    ['presentation record', ['openSync', 'lstatSync'], version.id + '.json'],
    ['prepared material', ['openSync', 'lstatSync'], version.id + '.candidate'],
    ['proof of delivery', ['openSync', 'lstatSync'], version.id + '.chat'],
    ['approved document', ['readFileSync'], base.get('SD').path],
    ['document it depends on', ['readFileSync'], base.get('PRD').path],
    ['folder check', ['realpathSync', 'statSync'], base.get('SD').path],
  ]) {
    // Every approval first confirms the whole Run and reports a failure there as
    // unconfirmed. The next read belongs to the check of the revised version.
    let position = 0, failed;
    do failed = withFailure(functions, path => path.endsWith(target), () => approve(input), ++position);
    while (failed.reason === 'seal_invalid' && failed.outcome === 'recovery_required');
    assert.equal(failed.family_result.outcome, 'retryable_failure', name + ': ' + JSON.stringify(failed));
    assert.equal(failed.reason, 'write_not_committed', name);
    assert.match(failed.family_result.recovery, /^Retry the identical command/u, name);
    assert.ok(!JSON.stringify([failed.reason, failed.family_result]).includes('EBUSY'), name + ' shows no system message or local path');
    assert.equal(runText(), before, name);
  }

  assert.equal(approve(input).outcome, 'accepted', 'The same command succeeds once the file can be read');
  delivery.close();
});

test('no approval rests on a read that failed', async () => {
  run.restore(PHASE);
  const version = prepared('SD', edited('SD'));
  const { delivery } = await deliver(version);
  delivery.close();
  const input = approval(version), before = runText(), path = run.state().artefacts.get('UR').path;
  // Some readers answer a failed read with a default instead of an error. Before
  // the decision is written, none of these answers may reach it.
  let position = 0, result;
  do {
    result = withFailure(['readFileSync'], file => file.endsWith(path), () => approve(input), ++position);
    assert.notEqual(result.outcome, 'accepted', position + ': ' + JSON.stringify(result));
  } while (runText() === before);
  assert.ok(position > 10, 'The check reads the document several times: ' + position);
  assert.equal(result.outcome, 'recovery_required', 'Only the confirmation after the write is missing');
  assert.match(result.effect.allowed_after_approval, /^Draft or refine the Task\/Test Plan/u);
});

test('a byte order mark does not hide the result of a report', () => {
  for (const parts of [false, true]) {
    run.restore(PHASE);
    const report = MARK + '# CD+Tests\n- decision: pass\n\nSynthetic result of the fixture.\n';
    const { store, references: [source] } = transfer([{ slot: PHASE, content: report }], { parts });
    const input = { ...run.envelope(), command: { kind: 'step.record', payload: { step: 'internal', internal_step: PHASE, decision: 'pass', source } } };
    const recorded = send(store, 'agdf_record', input);
    assert.equal(recorded.outcome, 'accepted', JSON.stringify(recorded));
    const artefact = run.state().artefacts.get(PHASE);
    assert.equal(fs.readFileSync(join(root, artefact.path), 'utf8'), report, 'The report keeps its exact bytes');
    assert.equal(readArtefactHeading(root, artefact), PHASE);
  }
});

test('a byte order mark does not hide the result of a QA report from later readers', () => {
  run.restore('QA');
  const report = MARK + withSyntheticQaContent('# QA: Synthetic report\n- decision: pass\n\n## Scope\nFixture scope fulfilled.\n## Evidence\nActual fixture results registered.\n## Risks\nNo applicable open finding.\n');
  const { store, references: [material] } = transfer([{ slot: 'QA', content: report }]);
  const recorded = send(store, 'agdf_record', { ...run.envelope(),
    command: { kind: 'artefact.record', payload: { gate: 'QA', material, reviewed: true, reviewer: 'Synthetic reviewer', update_draft: false } } });
  assert.equal(recorded.outcome, 'accepted', JSON.stringify(recorded));
  assert.equal(approved('QA'), report, 'The report keeps its exact bytes');
  assert.deepEqual(observeDecisionContent(root, run.state(), { gate: 'QA' }).gaps, []);
});

test('a byte order mark hides neither a proposal nor its document', async () => {
  for (const parts of [false, true]) {
    run.restore(PHASE);
    const document = MARK + edited('SD'), version = prepared('SD', document, { mark: MARK, parts });
    const { delivery, pages } = await deliver(version);
    assert.ok(pages.map(page => page.text).join('').includes(document), 'The version is shown exactly as it will be stored');
    const accepted = approve(approval(version));
    assert.equal(accepted.outcome, 'accepted', JSON.stringify(accepted));
    assert.equal(approved('SD'), document, 'The document keeps its exact bytes');
    assert.equal(validateRevisionHistory(root, readSourceRevisions(run.state().content).receipts.at(-1)), true);
    delivery.close();
  }
});
