import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {SOURCE_PHASE_MATRIX} from '../../core/test/fixtures/source-phase-matrix.js';

const args=process.argv.slice(2);
assert.ok(!args.length || ([2,4].includes(args.length) && args[0]==='--source-gate' && Object.hasOwn(SOURCE_PHASE_MATRIX,args[1]) &&
  (args.length===2 || (args[2]==='--phase' && SOURCE_PHASE_MATRIX[args[1]].includes(args[3])))), 'Invalid source-gate/phase test selector');
const matrix=args.length ? {[args[1]]:args.length===4 ? [args[3]] : SOURCE_PHASE_MATRIX[args[1]]} : SOURCE_PHASE_MATRIX;
// Planning validates selectors before generation or MCP dependency installation.
const [{createOwnedRuntimeFixture},{createExpandedSourceRevisionFixture},{readSourceRevisions},
  {validateRevisionHistory},{runSealState},{withStdioClient}]=await Promise.all([
  import('./owned-runtime.js'),import('../../cli/scripts/fixtures/expanded-source-revision.js'),
  import('../../core/lib/control-state/run-source-revisions.js'),import('../../core/lib/control-state/run-revision-history.js'),
  import('../../core/lib/control-state/run-seal.js'),import('./helpers.js'),
]);
const runtime=createOwnedRuntimeFixture({controlRuns:[]}),root=runtime.governanceTarget,seeds=mkdtempSync(join(tmpdir(),'agdf-mcp-expanded-seeds-'));
try {
  const cli=join(runtime.dispatcherRoot,'bin/create-agdf.js'),fixture=createExpandedSourceRevisionFixture(root,cli,seeds);
  const {f,restore,prepare,state}=fixture;let cells=0;
  await withStdioClient(runtime,async client=>{
    const call=async input=>{const result=await client.callTool({name:'agdf_revise',arguments:input});assert.ok(result.structuredContent,JSON.stringify(result));return result.structuredContent;};
    for(const [gate,phases] of Object.entries(matrix))for(const phase of phases){
      console.log(`SCN-069/074: starting ${gate}/${phase}`);
      restore(phase);const {input}=prepare(gate),before=readFileSync(f.state,'utf8');
      const commandPath=join(root,f.prefix+'cli-command-'+randomUUID()+'.json');writeFileSync(commandPath,JSON.stringify(input));
      const cliPreview=JSON.parse(execFileSync(process.execPath,[cli,'agdf-revise','--command-file',commandPath],{encoding:'utf8'}));
      const preview=await call(input);assert.equal(preview.outcome,'accepted',JSON.stringify({gate,phase,preview}));
      assert.equal(cliPreview.outcome,'accepted',JSON.stringify(cliPreview));assert.deepEqual(cliPreview.family_result,preview.family_result);
      assert.equal(readFileSync(f.state,'utf8'),before,'Both adapters keep preview read-only');
      const applied={...input,command:{kind:'source_revision.apply',payload:{...input.command.payload,
        preview_digest:preview.family_result.preview_digest,confirmation:preview.family_result.confirmation_selector}}};
      const started=performance.now();
      const result=await call(applied);
      console.log(`SCN-069/074: ${gate}/${phase} apply ${Math.round(performance.now()-started)}ms (${result.outcome})`);
      if(result.outcome==='effect_unknown'){
        // Inspect the original request before the disposable Run is removed.
        // This is diagnostic only. A timeout still fails the acceptance check.
        const {inspectRunOperation}=await import('../../core/lib/control-state/run-operation-status.js');
        const status=inspectRunOperation(root,{runId:applied.run_id,operationId:applied.operation_id,targetId:applied.target_id});
        console.log('Original revision status',JSON.stringify({status:status.status,reason:status.reason,
          pending:status.pending?.matches_operation,receipt:status.receipt?.operation_id===applied.operation_id}));
      }
      assert.equal(result.outcome,'accepted',JSON.stringify({gate,phase,result}));
      const receipt=readSourceRevisions(state().content).receipts.at(-1);
      assert.equal(receipt.schema_version,'resolved/1');
      assert.equal(receipt.input_resolution.record_version,'4');
      assert.equal(receipt.input_resolution.effective_digest,receipt.command_digest);
      assert.equal(receipt.initiating_phase,phase);assert.equal(validateRevisionHistory(root,receipt),true);
      assert.equal(runSealState(root,state().content).status,'valid');assert.equal(state().approvals.get('QA').status,'missing');assert.equal(state().approvals.get('UAT').status,'missing');
      writeFileSync(commandPath,JSON.stringify(applied));
      const replay=JSON.parse(execFileSync(process.execPath,[cli,'agdf-revise','--command-file',commandPath],{encoding:'utf8'}));
      assert.equal(replay.outcome,'already_applied');assert.equal((await call(applied)).outcome,'already_applied');
      assert.equal(readSourceRevisions(state().content).receipts.length,1);
      cells++;
      console.log(`SCN-069/074: passed ${gate}/${phase}`);
    }
  });
  assert.equal(cells,Object.values(matrix).flat().length);console.log(`SCN-069/074: all ${cells} selected source/phase cells passed through actual generated CLI command adapter and owned STDIO MCP: identical read-only preview, canonical receipt/history, QA withdrawal and cross-adapter replay. Synthetic disposable decisions only; no native host proof.`);
} finally {rmSync(seeds,{recursive:true,force:true});runtime.dispose();}
