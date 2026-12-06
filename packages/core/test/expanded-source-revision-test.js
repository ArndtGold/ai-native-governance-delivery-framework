import { withSyntheticQaContent } from './fixtures/decision-content.js';
import assert from 'node:assert/strict';
import {createExpandedSourceRevisionFixture,SOURCE_PHASE_MATRIX} from '../../cli/scripts/fixtures/expanded-source-revision.js';
import { randomUUID } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { syntheticPrd } from '../../cli/scripts/fixtures/prd-definition.js';
import { syntheticSd } from '../../cli/scripts/fixtures/sd-definition.js';
import { syntheticTp } from '../../cli/scripts/fixtures/late-source-revision.js';
import { readSourceRevisions } from '../lib/control-state/run-source-revisions.js';
import { createRunMaterialStore } from '../lib/control-state/run-material.js';
import { createRunCommandService } from '../lib/control-state/run-command-service.js';
import { createPresentationDelivery } from '../lib/control-state/presentation-delivery.js';
import { documentVersionFields, presentedDocumentVersionFields } from '../lib/control-state/document-version.js';
import { createHash } from 'node:crypto';
import { recoverPendingRunStep } from '../lib/control-state/run-step-transaction.js';
import { canonicalRunText } from '../lib/control-state/run-text.js';
import { createControlInspectService } from '../lib/control-inspect/service.js';
import { parseControlInspectFunctionArguments } from '../lib/control-inspect/contract.js';
import { createCoreServices } from '../lib/index.js';
import { mcpControlContinuation } from '../lib/skill-dispatch/mcp-continuation.js';
import { interactionLocales } from '../lib/resources/context.js';
import { sourceRevisionBoundary } from '../lib/control-state/run-revision-boundary.js';
import { artefactFileDigest, runSealState } from '../lib/control-state/run-seal.js';
import { validateRevisionHistory } from '../lib/control-state/run-revision-history.js';

const root = mkdtempSync(join(tmpdir(), 'agdf-expanded-revision-')), seeds = mkdtempSync(join(tmpdir(), 'agdf-expanded-seeds-'));
try {
  const cli = resolve(import.meta.dirname, '../../cli/bin/create-agdf.js');
  execFileSync('git', ['init', '-q', root]); execFileSync(process.execPath, [cli, 'init', '--dir', root, '--language', 'en']);
  const {f,service,state,read,envelope,record,approve,restore,prepare}=createExpandedSourceRevisionFixture(root,cli,seeds);
  const matrix=SOURCE_PHASE_MATRIX;let cells=0;
  for(const [gate,phases] of Object.entries(matrix))for(const phase of phases){
    restore(phase);const before=readFileSync(f.state,'utf8'), old=state();const {p,input,preview}=prepare(gate);
    assert.equal(preview.outcome,'accepted',JSON.stringify({gate,phase,preview}));assert.equal(readFileSync(f.state,'utf8'),before,'Preview is read-only');
    const review = preview.family_result.revision_review;
    const required = p.value.impact_assessment.analyses.filter(row => row.disposition === 'reassess').map(row => row.type);
    assert.equal(review.effective_source.digest, artefactFileDigest(root, old.artefacts.get(gate).path));
    const downstream = ['UR', 'PRD', 'SD', 'TP'].slice(['UR', 'PRD', 'SD', 'TP'].indexOf(gate) + 1);
    assert.deepEqual(review.affected_documents.map(row => row.type), downstream.filter(type => old.artefacts.get(type)?.path));
    for (const row of review.affected_documents) {
      assert.equal(row.digest, artefactFileDigest(root, old.artefacts.get(row.type).path));
      assert.equal(row.status, old.artefacts.get(row.type).status);
      assert.equal(row.approval_status, old.approvals.get(row.type)?.status ?? 'missing');
    }
    assert.deepEqual(review.affected_evidence, p.value.quality_assessment.filter(row => row.disposition === 'reassess').map(row => row.record));
    assert.deepEqual(review.required_before_decision.map(row => row.type), gate === 'UR' ? [] : required);
    assert.deepEqual(review.required_after_decision, gate === 'UR' ? required : []);
    if (phase === 'CD+Tests') {
      const store = createRunMaterialStore();
      const base = read(old.artefacts.get(gate).path);
      const candidate = '\uFEFF' + base.replace(/^# .*$/m, '# Proposed revision')
        + '\r\nKeep "  Alpha   Beta  " as written.\r\n  Verify exact equality.\r\n';
      const staged = store.stage({ ...envelope(), command: { kind: 'material.stage', payload: { action: 'put', files: [
        { slot: 'EVIDENCE', content: JSON.stringify(p.value) }, { slot: gate, content: candidate },
      ] } } });
      assert.equal(staged.outcome, 'accepted', JSON.stringify(staged));
      const [impact, document] = staged.family_result.files.map(file => file.reference);
      const compare = { ...input, command: { kind: 'source_revision.preview', payload: { source_gate: gate,
        proposal: { impact, candidate: document } } } };
      const command = createRunCommandService({ materialGrants: store.grants(compare) });
      const inspected = command('agdf_revise', compare);
      assert.equal(inspected.outcome, 'accepted', JSON.stringify(inspected));
      const proposed = inspected.family_result.revision_review.candidate;
      assert.equal(proposed.content, candidate);
      assert.equal(proposed.digest, document.digest);
      assert.notEqual(proposed.content_digest, document.digest, 'The presentation identifies exact UTF-8 bytes including BOM and CRLF');
      assert.notEqual(inspected.family_result.preview_digest, preview.family_result.preview_digest);
      assert.equal(inspected.family_result.confirmation_selector, undefined);
      assert.equal(inspected.recording_calls, undefined);
      {
        const restyled = '\uFEFF' + base.replace(/\r?\n/g, '\r\n');
        const restaged = store.stage({ ...envelope(), command: { kind: 'material.stage', payload: { action: 'put', files: [
          { slot: 'EVIDENCE', content: JSON.stringify(p.value) }, { slot: gate, content: restyled },
        ] } } });
        assert.equal(restaged.outcome, 'accepted', JSON.stringify(restaged));
        const [restyledImpact, restyledDocument] = restaged.family_result.files.map(file => file.reference);
        const request = { ...input, command: { kind: 'source_revision.preview', payload: { source_gate: gate,
          proposal: { impact: restyledImpact, candidate: restyledDocument } } } };
        const restyledPreview = createRunCommandService({ materialGrants: store.grants(request) })('agdf_revise', request);
        assert.equal(restyledPreview.outcome, 'accepted', JSON.stringify(restyledPreview));
        assert.deepEqual(restyledPreview.family_result.revision_review.candidate.changes, [],
          'Line endings and a byte order mark are no change to the bound text');
      }
      const { prerequisite_reviews: checks } = inspected.family_result.revision_review;
      assert.deepEqual(checks.map(row => row.type), gate === 'UR' ? [] : required);
      function withReports(reports) {
        const refs = Object.fromEntries(Object.entries(reports).map(([slot, content]) => {
          const path = f.prefix + randomUUID() + '.md';
          writeFileSync(join(root, path), content);
          return [slot, { path, digest: artefactFileDigest(root, path) }];
        }));
        const request = { ...compare, command: { ...compare.command, payload: { source_gate: gate,
          proposal: { impact, candidate: document, reviews: refs } } } };
        return createRunCommandService({ materialGrants: store.grants(request) })('agdf_revise', request);
      }
      let eligible = inspected;
      if (gate === 'UR') {
        assert.equal(withReports({ 'UX Intent Definition': '# Premature review' }).reason, 'revision_review_unexpected');
      } else {
        const brownfield = checks.find(row => row.type === 'Brownfield Review');
        assert.ok(brownfield?.basis_digest);
        const report = '# Brownfield Review\n\n## Mode / Slice Decision\n\n- decision: ' + old.mode_slice_decision.decision
          + '\n\n## UI / UX Impact Routing\n\n- ux_intent_definition_required: yes\n\n## Revision Review\n\n- review_basis: ' + brownfield.basis_digest;
        const route = old.mode_slice_decision.decision, otherRoute = route === 'structured_delivery' ? 'structured_slice' : 'structured_delivery';
        const rerouted = withReports({ 'Brownfield Review': report.replace('- decision: ' + route, '- decision: ' + otherRoute) });
        assert.equal(rerouted.outcome, 'accepted', JSON.stringify(rerouted));
        const [changedRoute] = rerouted.family_result.revision_review.prerequisite_reviews;
        assert.equal(changedRoute.status, 'blocked');
        assert.equal(changedRoute.reason, 'revision_route_changed');
        assert.ok([route, otherRoute, 'source_revision.apply'].every(text => changedRoute.recovery.includes(text)), changedRoute.recovery);
        assert.ok(rerouted.family_result.next_action.includes(changedRoute.recovery), 'A changed route names its reason and way forward');
        const reviewed = withReports({ 'Brownfield Review': report });
        assert.equal(reviewed.outcome, 'accepted', JSON.stringify(reviewed));
        const [bf, ux] = reviewed.family_result.revision_review.prerequisite_reviews;
        assert.equal(bf.status, 'complete');
        assert.equal(ux.status, 'pending');
        assert.deepEqual(reviewed.family_result.revision_review.required_before_decision.map(row => row.type), ['UX Intent Definition']);
        const metadata = '\n\n## Revision Review\n\n- review_basis: ' + ux.basis_digest;
        const reportUx = '# UX Intent Definition\n\nStatus: ready\n- decision: ready' + metadata;
        const finished = withReports({ 'Brownfield Review': report, 'UX Intent Definition': reportUx });
        eligible = finished;
        assert.equal(finished.outcome, 'accepted', JSON.stringify(finished));
        assert.equal(finished.family_result.revision_review.prerequisites_complete, true);
        assert.deepEqual(finished.family_result.revision_review.required_before_decision, []);
        const misleading = withReports({ 'Brownfield Review': report, 'UX Intent Definition': '# UX Intent Definition\n\n~~~\n- decision: ready\n~~~' + metadata });
        assert.equal(misleading.family_result.revision_review.prerequisite_reviews.at(-1).status, 'blocked');
        const restated = withReports({ 'Brownfield Review': report + '\n', 'UX Intent Definition': reportUx });
        assert.equal(restated.reason, 'revision_review_basis_changed', 'UX depends on the exact renewed Brownfield report');
      }
      const original = canonicalRunText(base).split('\n'), updated = canonicalRunText(candidate).split('\n');
      for (const change of proposed.changes.toReversed()) {
        assert.deepEqual(original.slice(change.previous_line - 1, change.previous_line - 1 + change.removed.length), change.removed);
        const index = change.proposed_line - 1;
        original.splice(change.previous_line - 1, change.removed.length, ...updated.slice(index, index + change.proposed_line_count));
      }
      assert.equal(original.join('\n'), canonicalRunText(candidate));
      assert.equal(read(old.artefacts.get(gate).path), base);
      assert.equal(readFileSync(f.state, 'utf8'), before);
      const wrongSlot = { ...compare, command: { ...compare.command, payload: { ...compare.command.payload, proposal: { impact, candidate: impact } } } };
      assert.equal(command('agdf_revise', wrongSlot).outcome, 'rejected');
      const prepareCall = eligible.next_calls[0];
      const offer = createRunCommandService({materialGrants:store.grants(prepareCall.arguments)})(prepareCall.tool,prepareCall.arguments);
      assert.equal(offer.outcome, 'accepted', JSON.stringify(offer).slice(0,800));
      const { presentation_id,document_version } = offer.family_result;
      // The ordinary approval path accepts a reply with surrounding whitespace.
      const approval = { ...envelope(), command: { kind: 'approval.record', payload: {gate,presentation_id,response:' Approval: '+gate+'\n'} } };
      assert.equal(service('agdf_approve', approval).outcome,'rejected','Preparing a replacement is insufficient');
      const delivery = createPresentationDelivery(); delivery.remember(prepareCall.arguments,offer);
      let part = offer.next_calls[0], exact = '';
      while (part) {
        const page = await delivery.deliver(part.arguments);
        assert.equal(page.outcome, 'accepted', JSON.stringify(page).slice(0,800));
        exact += page.presentation_delivery.text;
        if (!page.presentation_delivery.complete) {
          assert.equal(page.approval_call, undefined);
          assert.equal(service('agdf_approve', approval).outcome,'rejected','Partial delivery has no authority');
        }
        part = page.next_calls[0];
      }
      assert.ok(exact.includes(candidate));
      const comparison = exact.split('\n## Changes\n').at(-1).split('\n## Effects of approval\n')[0];
      assert.match(comparison, /Previous · lines 1\n+```diff\n-# [^\n]+\n```\n+Proposed · lines 1\n+```diff\n\+# Proposed revision/);
      assert.ok(comparison.includes('+Keep "  Alpha   Beta  " as written.\n+  Verify exact equality.'));
      assert.equal(readFileSync(f.state,'utf8'),before);
      if (gate === 'PRD') {
        const snapshot = join(seeds,'revision-decision');
        const control = join(root,'.agdf');
        cpSync(control,snapshot,{recursive:true});
        for (const stage of ['intent','archive_file','output','run_after_rename','run','retired']) {
          const worker = `import {createRunCommandService} from ${JSON.stringify(new URL('../lib/control-state/run-command-service.js',import.meta.url).href)};
            const r=createRunCommandService({checkpoint(point){if(point===process.argv[2])process.exit(71)}})('agdf_approve',JSON.parse(process.argv[1]));
            console.log(r.reason);`;
          const interrupted = spawnSync(process.execPath,['--input-type=module','-e',worker,JSON.stringify(approval),stage],{encoding:'utf8'});
          assert.equal(interrupted.status,71,stage + ': ' + interrupted.stderr + interrupted.stdout);
          const recovered = recoverPendingRunStep(root,f.runId);
          const early = ['intent','archive_file','output'].includes(stage);
          assert.equal(recovered.status, early ? 'rolled_back' : stage === 'retired' ? 'none' : 'completed',stage);
          assert.equal(readFileSync(f.state,'utf8') === before,early,stage);
          assert.equal(read(old.artefacts.get(gate).path),early ? base : candidate,stage);
          assert.equal(runSealState(root,readFileSync(f.state,'utf8')).status,'valid',stage);
          assert.equal(service('agdf_approve',approval).outcome,early ? 'accepted' : 'already_applied',stage);
          rmSync(control,{recursive:true}); cpSync(snapshot,control,{recursive:true});
        }
      }
      const accepted = service('agdf_approve', approval);
      assert.equal(accepted.outcome,'accepted',JSON.stringify({gate,reason:accepted.reason,details:accepted.family_result}));
      const updatedState=state(), promoted=readSourceRevisions(updatedState.content).receipts.at(-1);
      assert.equal(updatedState.approvals.get(gate).status,'approved');
      assert.equal(read(updatedState.artefacts.get(gate).path),candidate);
      assert.equal(documentVersionFields(updatedState.content,gate,document.digest).document_version,document_version);
      const exactDigest = 'sha256:' + createHash('sha256').update(readFileSync(join(root, updatedState.artefacts.get(gate).path))).digest('hex');
      assert.deepEqual(documentVersionFields(updatedState.content, gate, exactDigest), {}, 'Version entries hold canonical digests');
      assert.equal(presentedDocumentVersionFields(root, updatedState.content, gate, exactDigest).document_version, document_version,
        'A presentation of the exact BOM and CRLF bytes still shows its version');
      assert.equal(validateRevisionHistory(root,promoted),true);
      assert.equal(runSealState(root,updatedState.content).status,'valid');
      for (const later of downstream) assert.equal(updatedState.approvals.get(later).status,'missing');
      assert.equal(service('agdf_approve',approval).outcome,'already_applied');
      delivery.close();
      store.close();
      restore(phase);
      mkdirSync(dirname(join(root,p.input.evidence)),{recursive:true});
      writeFileSync(join(root,p.input.evidence),JSON.stringify(p.value));
    }
    assert.equal(sourceRevisionBoundary(old,gate,1),null,'Retired policy cannot acquire authority');
    if (cells === 0) {
      const dispatchInput = { skillId: 'gate-check', surface: 'codex', presentationLanguage: 'en', expectedVersion: '0.31.0',
        workingDirectory: root, primaryTarget: root, targetSource: 'continued_target', runId: f.runId,
        intake: true, intakeMode: 'resume', expectedRevisionId: f.revision(), urAction: 'revise', interactionLocales };
      const core = createCoreServices();
      const routed = mcpControlContinuation(dispatchInput, core.dispatch(dispatchInput), ['agdf_record', 'agdf_revise']);
      assert.equal(routed.continuation?.phase, 'source_revision_preparation', JSON.stringify(routed.diagnostics));
      assert.equal(routed.continuation.source_gate, gate);
      const [contract] = routed.continuation.next_calls;
      const readInput = parseControlInspectFunctionArguments(contract.arguments,
        { surface: 'codex', expectedVersion: '0.31.0', interactionLocales });
      const form = core.inspect(readInput).report.prepared_call;
      assert.equal(form.call.arguments.command.payload.source_gate, gate);
      assert.ok(!form.required_inputs.some(key => key.endsWith('/source_gate')));
      assert.equal(readFileSync(f.state, 'utf8'), before, 'Preparing the routed revision leaves the source intact');
    }

    const applied={...input,command:{kind:'source_revision.apply',payload:{...input.command.payload,preview_digest:preview.family_result.preview_digest,confirmation:preview.family_result.confirmation_selector}}};
    const result=service('agdf_revise',applied);assert.equal(result.outcome,'accepted',JSON.stringify({gate,phase,result}));
    const after=state(), receipt=readSourceRevisions(after.content).receipts.at(-1);
    assert.equal(receipt.input_resolution.record_version,'4');assert.equal(receipt.policy_version,2);assert.equal(receipt.initiating_phase,phase);assert.equal(validateRevisionHistory(root,receipt),true);
    assert.equal(runSealState(root,after.content).status,'valid');assert.equal(after.approvals.get('QA').status,'missing');assert.equal(after.approvals.get('UAT').status,'missing');
    for(const type of ['UR','PRD','SD','TP'].slice(0,['UR','PRD','SD','TP'].indexOf(gate)))assert.deepEqual(after.approvals.get(type),old.approvals.get(type));
    const [continuation] = result.next_calls;
    assert.equal(continuation.tool, 'agdf_inspect');
    assert.equal(continuation.arguments.operation, 'authoring-inputs');
    assert.equal(continuation.arguments.expected_revision_id, receipt.resulting_revision_id);
    const inspect = createControlInspectService();
    const observed = inspect(parseControlInspectFunctionArguments(result.operation_status_call.arguments,
      { surface: 'codex', expectedVersion: '0.31.0', interactionLocales }));
    assert.equal(observed.outcome, 'inspect_result', JSON.stringify(observed.diagnostics));
    assert.deepEqual(observed.report.next_calls, [continuation], 'Lost reply recovery offers the same bound authoring read');
    const replay = service('agdf_revise', applied);
    assert.equal(replay.outcome, 'already_applied');
    assert.deepEqual(replay.next_calls, [continuation], 'Replay can resume only the current reopened revision');
    assert.equal(readSourceRevisions(state().content).receipts.length,1);cells++;
    const tampered={...receipt,initiating_phase:phase==='QA'?'CD+Tests':'QA'};assert.equal(validateRevisionHistory(root,tampered),false,'Archive pins original phase');
  }
  assert.equal(cells,22);
  // A decision card prepared again while a replacement waits leaves that
  // replacement current. The card stays part of the archived history.
  restore('UAT');
  {
    const { p, input } = prepare('UR');
    const store = createRunMaterialStore();
    const candidate = read(state().artefacts.get('UR').path).replace(/^# .*$/m, '# Proposed revision while UAT waits');
    const staged = store.stage({ ...envelope(), command: { kind: 'material.stage', payload: { action: 'put', files: [
      { slot: 'EVIDENCE', content: JSON.stringify(p.value) }, { slot: 'UR', content: candidate },
    ] } } });
    assert.equal(staged.outcome, 'accepted', JSON.stringify(staged));
    const [impact, document] = staged.family_result.files.map(file => file.reference);
    const compare = { ...input, command: { kind: 'source_revision.preview', payload: { source_gate: 'UR', proposal: { impact, candidate: document } } } };
    const eligible = createRunCommandService({ materialGrants: store.grants(compare) })('agdf_revise', compare);
    assert.equal(eligible.outcome, 'accepted', JSON.stringify(eligible));
    const prepareCall = eligible.next_calls[0];
    const offer = createRunCommandService({ materialGrants: store.grants(prepareCall.arguments) })(prepareCall.tool, prepareCall.arguments);
    assert.equal(offer.outcome, 'accepted', JSON.stringify(offer).slice(0, 800));
    const delivery = createPresentationDelivery(); delivery.remember(prepareCall.arguments, offer);
    for (let part = offer.next_calls[0]; part;) {
      const page = await delivery.deliver(part.arguments);
      assert.equal(page.outcome, 'accepted', JSON.stringify(page).slice(0, 800));
      part = page.next_calls[0];
    }
    const card = service('agdf_prepare', { ...envelope(), command: { kind: 'presentation.prepare', payload: { gate: 'UAT' } } });
    assert.equal(card.outcome, 'accepted', JSON.stringify(card));
    const approved = service('agdf_approve', { ...envelope(), command: { kind: 'approval.record', payload: { gate: 'UR',
      presentation_id: offer.family_result.presentation_id, response: 'Approval: UR' } } });
    assert.equal(approved.outcome, 'accepted', JSON.stringify({ reason: approved.reason, details: approved.family_result }));
    const promoted = readSourceRevisions(state().content).receipts.at(-1);
    assert.equal(promoted.replacement.presentation_id, offer.family_result.presentation_id);
    assert.equal(validateRevisionHistory(root, promoted), true);
    const manifest = JSON.parse(readFileSync(join(root, promoted.archive.path), 'utf8'));
    assert.ok(manifest.files.some(row => row.path.endsWith('/' + card.family_result.presentation_id + '.json')), 'The pending card is archived');
    delivery.close(); store.close();
  }
  // A design gap found by implementation-preparation Brownfield Analysis reaches its SD source and resets the analysis.
  restore('Brownfield Analysis');
  {
    const path=f.prefix+randomUUID()+'.md';writeFileSync(join(root,path),'# Brownfield Analysis\n- decision: revise\nSynthetic design gap routed to SD.\n');
    const analysed=service('agdf_record',{...envelope(),command:{kind:'step.record',payload:{step:'internal',internal_step:'Brownfield Analysis',decision:'revise',source:{path,digest:artefactFileDigest(root,path)}}}});
    assert.equal(analysed.outcome,'accepted',JSON.stringify(analysed));assert.equal(state().current_gate,'Brownfield Analysis');
    assert.equal(state().artefacts.get('Brownfield Analysis').status,'revise');
    const {input,preview}=prepare('SD');assert.equal(preview.outcome,'accepted',JSON.stringify(preview));
    const result=service('agdf_revise',{...input,command:{kind:'source_revision.apply',payload:{...input.command.payload,
      preview_digest:preview.family_result.preview_digest,confirmation:preview.family_result.confirmation_selector}}});
    assert.equal(result.outcome,'accepted',JSON.stringify(result));
    const after=state(), receipt=readSourceRevisions(after.content).receipts.at(-1);
    assert.equal(receipt.initiating_phase,'Brownfield Analysis');assert.equal(validateRevisionHistory(root,receipt),true);
    assert.notEqual(after.artefacts.get('Brownfield Analysis')?.status,'revise','The revise analysis no longer blocks the renewed source');
    assert.equal(after.approvals.get('SD').status,'missing');assert.equal(after.approvals.get('TP').status,'missing');
    assert.equal(after.approvals.get('PRD').status,'approved');
  }
  for(const mutate of [p=>p.initiating_phase='QA',p=>p.policy_version=1,p=>p.changed_statements[0].statement='Not in source',p=>p.changed_statements=[],p=>p.quality_assessment=[],p=>p.quality_assessment[0].disposition='retain',p=>p.impact_assessment.upstream[0].rationale='',p=>p.impact_assessment.earliest_source='UR']){
    restore('CD+Tests');const {p,input}=prepare('TP');mutate(p.value);writeFileSync(join(root,p.input.evidence),JSON.stringify(p.value));input.command.payload.proposal.digest=artefactFileDigest(root,p.input.evidence);
    const before=readFileSync(f.state,'utf8');assert.equal(service('agdf_revise',input).outcome,'rejected');assert.equal(readFileSync(f.state,'utf8'),before);
  }
  restore('CD+Tests');
  {
    const {p,input}=prepare('TP');
    const analysis=p.value.impact_assessment.analyses.find(row=>row.type==='Brownfield Review');
    const quality=p.value.quality_assessment.find(row=>row.record.type==='Brownfield Review');
    assert.equal(quality.association,'current');assert.deepEqual(quality.sources.map(row=>row.type),['UR']);
    analysis.disposition='retain';analysis.reason='Exact current analysis consumes unchanged approved UR only; task wording leaves its route unchanged.';
    quality.disposition='retain';quality.reason=analysis.reason;
    writeFileSync(join(root,p.input.evidence),JSON.stringify(p.value));input.command.payload.proposal.digest=artefactFileDigest(root,p.input.evidence);
    const preview=service('agdf_revise',input);assert.equal(preview.outcome,'accepted',JSON.stringify(preview));
    const result=service('agdf_revise',{...input,command:{kind:'source_revision.apply',payload:{...input.command.payload,
      preview_digest:preview.family_result.preview_digest,confirmation:preview.family_result.confirmation_selector}}});
    assert.equal(result.outcome,'accepted',JSON.stringify(result));assert.equal(state().artefacts.get('Brownfield Review').status,'done');
    assert.equal(state().current_gate,'TP');assert.equal(validateRevisionHistory(root,readSourceRevisions(state().content).receipts.at(-1)),true);
  }
  for (const gate of ['PRD','SD','TP']) {
    restore('UAT');
    const oldPresentation=service('agdf_prepare',{...envelope(),command:{kind:'presentation.prepare',payload:{gate:'UAT'}}});
    assert.equal(oldPresentation.outcome,'accepted');
    const {input,preview}=prepare(gate);
    const applied=service('agdf_revise',{...input,command:{kind:'source_revision.apply',payload:{...input.command.payload,
      preview_digest:preview.family_result.preview_digest,confirmation:preview.family_result.confirmation_selector}}});
    assert.equal(applied.outcome,'accepted',JSON.stringify(applied));
    const stale=service('agdf_approve',{...envelope(),command:{kind:'approval.record',payload:{gate:'UAT',
      presentation_id:oldPresentation.family_result.presentation_id,response:'Approval: UAT'}}});
    assert.equal(stale.outcome,'rejected','Old UAT material never grants renewed authority');
    const review=f.prefix+randomUUID()+'.md';writeFileSync(join(root,review),'# Brownfield Review\n- ux_intent_definition_required: no\nFresh synthetic applicability review under retained UR.\n');
    const routed=service('agdf_record',{...envelope(),command:{kind:'step.record',payload:{step:'route',route:'structured_delivery',reason:'Renew exact analytical proof for changed source',source:{path:review,digest:artefactFileDigest(root,review)}}}});
    assert.equal(routed.outcome,'accepted',JSON.stringify(routed));
    for(const type of ['PRD','SD','TP'].slice(['PRD','SD','TP'].indexOf(gate))){
      record(type,({PRD:syntheticPrd,SD:syntheticSd,TP:syntheticTp}[type])()+'\nFresh synthetic renewed source statement.\n');approve(type);
    }
    for(const step of ['Brownfield Analysis','CD+Tests','TP Review','Clean Implementation Review','CR']){
      const path=f.prefix+randomUUID()+'.md';writeFileSync(join(root,path),'# '+step+'\n- decision: pass\nFresh observed fixture result against renewed source.\n');
      const r=service('agdf_record',{...envelope(),command:{kind:'step.record',payload:{step:'internal',internal_step:step,decision:'pass',source:{path,digest:artefactFileDigest(root,path)}}}});assert.equal(r.outcome,'accepted',JSON.stringify(r));
    }
    record('QA',withSyntheticQaContent('# QA: Fresh renewed fixture\n- decision: pass\n\n## Scope\nRenewed source fulfilled.\n## Evidence\nFresh exact checks and reviews recorded.\n## Risks\nNo applicable open finding.\n'));approve('QA');
    const freshUat=service('agdf_prepare',{...envelope(),command:{kind:'presentation.prepare',payload:{gate:'UAT'}}});assert.equal(freshUat.outcome,'accepted',JSON.stringify(freshUat));
    assert.notEqual(freshUat.family_result.presentation_id,oldPresentation.family_result.presentation_id);assert.equal(state().current_gate,'UAT');
    assert.equal(state().evidence_applicability.by_step.get('QA').applicability,'current');
  }
  restore('UAT');const denied=prepare('TP');approve('UAT');denied.p.value.expected_revision_id=f.revision();
  writeFileSync(join(root,denied.p.input.evidence),JSON.stringify(denied.p.value));
  denied.input.expected_revision_id=f.revision();denied.input.command.payload.proposal.digest=artefactFileDigest(root,denied.p.input.evidence);
  assert.equal(service('agdf_revise',denied.input).outcome,'rejected','Deliberate UAT prohibits a fresh revision');
  console.log('SCN-069/070/072/073/074: all 22 canonical phase/source cells, Brownfield Analysis design-gap revision, exact upstream retention, post-QA withdrawal, version-pinned archive/replay and invalid proof rejection passed (synthetic only).');
} finally {rmSync(root,{recursive:true,force:true});rmSync(seeds,{recursive:true,force:true});}
