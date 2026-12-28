import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cpSync, mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { parse } from 'yaml';
import { ciJobs, ciJobPlan, ciGraphMatrices, testInventory, partitionTests, plannedTestFiles, uncoveredCoreTests, CI_EXEMPT_CORE_TESTS, CI_TEST_BUDGET_SECONDS, CI_EXECUTION_BUDGET_MS } from './ci-plan.mjs';
import { verificationPlan } from './verify-ci.mjs';
import { SOURCE_PHASE_MATRIX } from '../packages/core/test/fixtures/source-phase-matrix.js';
import { CONTROL_COMMAND_PACKAGE_PARTS } from '../packages/cli/scripts/control-command-package-parts.js';
import { TEST_DOMAINS } from './ci-test-domains.mjs';
import { deliveryModeCases } from '../packages/mcp-server/test/fixtures/delivery-mode-cases.js';

const preparation = ['dependencies', 'ui-dependencies', 'ui-build', 'generate', 'build-contracts', 'evals', 'assemble', 'prepare', 'mcp-dependencies'];

test('delivery mode CI cells preserve both routes and both protocol versions within isolated jobs', () => {
  assert.deepEqual(deliveryModeCases([], { structured:true }).map(row => [row.protocol,row.route]), [
    ['legacy','structured_delivery'],['legacy','structured_slice'],['modern','structured_delivery'],['modern','structured_slice'],
  ]);
  const inventory=testInventory({suite:'mcp'});
  for (const [file,count,structured] of [['structured-flow.test.js',4,true],['verified-change-flow.test.js',2,false]]) {
    const cells=inventory.filter(row=>row.args[0]===`./test/${file}`);
    assert.equal(cells.length,count); assert.equal(new Set(cells.map(row=>row.id)).size,count);
    for(const cell of cells) { assert.equal(cell.isolated,true); assert.equal(deliveryModeCases(cell.args.slice(1),{structured}).length,1); }
  }
  for(const args of [['--route','unknown'],['--protocol','unknown'],['--protocol'],['--protocol','legacy','--protocol','modern'],['--unknown','legacy']])
    assert.throws(()=>deliveryModeCases(args,{structured:true}),/invalid_delivery_test_selector/);
  assert.throws(()=>deliveryModeCases(['--route','structured_slice']),/invalid_delivery_test_selector/);
});

test('every Core test file runs in a CI partition and an unwired one is named', () => {
  const uncovered = uncoveredCoreTests();
  assert.deepEqual(uncovered, [], `Core test files outside every CI npm chain: ${uncovered.join(', ')}; `
    + 'add each to the npm chain of its area (scripts/ci-test-domains.mjs) or to CI_EXEMPT_CORE_TESTS with a reason');
  const unwired = 'packages/core/test/run-title-test.js';
  const inventory = testInventory().filter(command => !command.args.some(arg => arg.endsWith('/run-title-test.js')));
  assert.deepEqual(uncoveredCoreTests({ inventory }), [unwired]);
  // An exception names an existing file that CI really leaves out, with a reason; a stale entry fails.
  const ciFiles = plannedTestFiles();
  for (const [file, reason] of CI_EXEMPT_CORE_TESTS) {
    assert.ok(readdirSync(new URL('../packages/core/test/', import.meta.url)).includes(file.split('/').at(-1)), `${file} exists`);
    assert.ok(reason.length > 20, `${file} states its reason`);
    assert.ok(!ciFiles.has(file), `${file} runs in CI and needs no exception`);
  }
});

test('every OS/Node lane covers the entire canonical inventory and required checks', () => {
  const inventory = testInventory();
  const keys = commands => commands.map(c => JSON.stringify([c.cwd, c.tool, c.args, c.env ?? {}])).sort();
  const jobs = ciJobs();
  assert.equal(new Set(jobs.map(row => row.id)).size, jobs.length);
  assert.equal(new Set(jobs.map(row => row.label)).size, jobs.length);
  assert.equal(new Set(jobs.map(row => row.graphLabel)).size, jobs.length, 'compact status names remain unique');
  const lanes = [...new Set(jobs.map(row => `${row.os}/${row.node}`))];
  assert.deepEqual(lanes, ['ubuntu-latest/22', 'windows-latest/22', 'ubuntu-latest/24']);
  for (const lane of lanes) {
    const rows = jobs.filter(row => `${row.os}/${row.node}` === lane);
    // Keep an independent comparison with the full npm inventory. Only this
    // one Windows file may replace a canonical invocation by two selectors.
    const expected = inventory.flatMap(c => {
      if (lane !== 'windows-latest/22' || !c.args.includes('../core/test/revision-candidate-test.js')) return [c];
      return ['--test-name-pattern', '--test-skip-pattern'].map(flag =>
        ({ ...c, args: ['--test', `${flag}=number reserved|stays reserved|cannot free`, '../core/test/revision-candidate-test.js'] }));
    });
    assert.deepEqual(keys(rows.flatMap(row => row.commands ?? [])), keys(expected));
    assert.ok(rows.filter(row => row.kind === 'tests').every(row => row.seconds <= CI_TEST_BUDGET_SECONDS));
    const checks = rows.filter(row => row.kind === 'checks');
    const stageKeys = stages => stages.map(stage => JSON.stringify(stage)).sort();
    const nonPreparation = stage => !preparation.includes(stage.id) && stage.id !== 'cli-smoke';
    assert.deepEqual(stageKeys(checks.flatMap(row => ciJobPlan(row).filter(nonPreparation))),
      stageKeys(verificationPlan({ lane: rows[0].lane }).filter(nonPreparation)), 'all former checks retain exactly one owner');
    assert.equal(checks.some(row => row.area === 'documentation'), rows[0].lane === 'repository');
    for (const row of rows) {
      const plan = ciJobPlan(row), ids = plan.map(stage => stage.id);
      for (const before of preparation) {
        assert.ok(ids.includes(before), `${row.id}: missing ${before}`);
      }
      assert.ok(ids.indexOf('ui-build') < ids.indexOf('generate'));
      const runsUiTests = row.kind === 'checks' && row.area === 'ui';
      assert.equal(ids.includes('ui-tests'), runsUiTests, row.id);
      if (runsUiTests) assert.ok(ids.indexOf('generate') < ids.indexOf('ui-tests'), row.id);
      assert.ok(ids.indexOf('assemble') < ids.indexOf('mcp-dependencies'));
      if (row.kind === 'tests') {
        assert.ok(row.commands.every(command => command.domain === row.area), `${row.id}: mixed functional areas`);
        assert.ok(ids.indexOf('mcp-dependencies') < ids.findIndex(id => id.startsWith('cli-')));
        assert.ok(Object.hasOwn(TEST_DOMAINS, row.area));
      }
      assert.ok(row.label.includes(`Node ${row.node}`));
      assert.ok(row.graphLabel.includes(`${row.os === 'windows-latest' ? 'Win' : 'Linux'}${row.node}`));
      assert.doesNotMatch(row.graphLabel, /\//, 'graph names must not hide functional content in a slash hierarchy');
      assert.ok(row.graphLabel.length <= 24, `${row.id}: graph label is too long`);
      assert.doesNotMatch(row.id, /-tests-\d+$|^.*-checks$/);
    }
  }
  const selected = inventory.filter(c => c.args.includes('--source-gate'));
  const cells = Object.entries(SOURCE_PHASE_MATRIX).flatMap(([gate, phases]) => phases.map(phase => [gate, phase]));
  assert.deepEqual(selected.map(c => [c.args[c.args.indexOf('--source-gate') + 1], c.args[c.args.indexOf('--phase') + 1]]).sort(), cells.sort());
  assert.equal(selected.length, 22);
  const packageParts = inventory.filter(c => c.args[0] === 'scripts/control-command-package-test.js');
  assert.deepEqual(packageParts.map(c => c.args.slice(1)), Object.keys(CONTROL_COMMAND_PACKAGE_PARTS).map(part => ['--part', part]));
  assert.ok(packageParts.every(c => c.domain === 'packages' && !c.isolated));
  for (const suite of ['cli', 'mcp']) for (const row of ciJobs({ suite }).filter(row => row.commands?.some(c => c.args.includes('--phase')))) {
    assert.equal(row.commands.length, 1, `${row.id}: source/phase fixtures need an exclusive job`);
    const args = row.commands[0].args, gate = args[args.indexOf('--source-gate') + 1], phase = args[args.indexOf('--phase') + 1];
    assert.ok(row.label.includes(`${gate} changed during ${phase}`));
    assert.equal(row.area, 'revisions');
  }
  assert.deepEqual(keys(testInventory({ suite: 'mcp' })), keys(inventory.filter(c => c.cwd === 'packages/mcp-server')));
  const mcp = ciJobs({ scope: 'linux', suite: 'mcp' })[0];
  const published = ciJobPlan(mcp, { suite: 'mcp', published: true });
  assert.deepEqual(published.find(stage => stage.id === 'mcp-dependencies').commands[0].args,
    ['scripts/release/install-published-mcp.mjs']);
  assert.deepEqual(ciJobPlan(mcp, { suite: 'mcp' }).find(stage => stage.id === 'mcp-dependencies').commands[0].args,
    ['ci', '--ignore-scripts']);
  assert.throws(() => ciJobPlan(mcp, { published: true }), /MCP-only/);
});

test('the workflow matrix exposes functional labels for repository, release and published MCP callers', () => {
  for (const suite of ['cli', 'mcp']) {
    const result = spawnSync(process.execPath, ['scripts/ci-plan.mjs', '--matrix', 'true', '--scope', 'linux', '--suite', suite], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    const { include: rows } = JSON.parse(result.stdout);
    assert.ok(rows.length > 0 && rows.length <= 256);
    assert.ok(rows.every(row => row.os === 'ubuntu-latest' && row.node === 22));
    assert.ok(rows.every(row => row.label && row.graphLabel && row.area && !row.commands && !row.checkStages));
    assert.equal(rows.some(row => row.kind === 'checks'), suite === 'cli');
    for (const row of rows) {
      const job = ciJobs({ scope: 'linux', suite }).find(job => job.id === row.id);
      assert.ok(job, `matrix selector must resolve: ${row.id}`);
      assert.equal(job.label, row.label);
      assert.equal(job.graphLabel, row.graphLabel);
      const plan = ciJobPlan(job, { suite, published: suite === 'mcp' });
      assert.ok(plan.length > 0);
      if (suite === 'mcp') assert.equal(plan.find(stage => stage.id === 'mcp-dependencies').commands[0].tool, 'node');
    }
  }
});

test('compact graph names retain purpose, platform, partition and revision scenario', () => {
  const jobs = ciJobs();
  const label = id => jobs.find(row => row.id === id).graphLabel;
  assert.equal(label('linux-22-activation'), 'Skills · Linux22');
  const mcpParts = jobs.filter(row => row.area === 'mcp' && row.os === 'windows-latest' && row.node === 22 && !row.commands?.some(command=>command.isolated)).length;
  assert.equal(label('windows-22-mcp-part-4'), `MCP · Win22 4of${mcpParts}`);
  assert.equal(label('linux-22-mcp-structured-delivery-legacy'),'Full legacy · Linux22');
  assert.equal(label('windows-22-mcp-verified-change-modern'),'VC modern · Win22');
  assert.equal(label('windows-22-revision-ur-during-qa'), 'UR→QA · Win22');
  assert.equal(label('linux-24-revision-prd-during-cd-tests'), 'PRD→CD+Tests · Linux24');
  assert.equal(label('windows-22-revision-sd-during-brownfield-analysis'), 'SD→BA · Win22');
  assert.equal(label('linux-22-checks-contracts'), 'Contracts · Linux22');
  for (const suite of ['cli', 'mcp']) {
    const rows = ciJobs({ suite });
    assert.equal(new Set(rows.map(row => row.graphLabel)).size, rows.length);
    for (const row of rows) {
      const part = /-part-(\d+)$/.exec(row.id);
      if (part) assert.ok(row.graphLabel.endsWith(`${part[1]}of${rows.filter(other => other.area === row.area && other.os === row.os && other.node === row.node && !other.commands?.some(command => command.isolated)).length}`));
    }
  }
});

test('measured Windows MCP lifecycle and whole-flow costs prevent the exhausted partition from recurring', () => {
  const jobs = ciJobs().filter(row => row.os === 'windows-latest');
  const lifecycle = jobs.find(row => row.commands?.some(command => command.args.includes('scripts/mcp-lifecycle-test.js')));
  const wholeFlow = jobs.find(row => row.commands?.some(command => command.args.includes('./test/whole-flow.test.js')));
  assert.ok(lifecycle && wholeFlow);
  assert.notEqual(lifecycle.id, wholeFlow.id, 'run 39142873658 exhausted its budget when both heavy fixtures shared one job');
  assert.ok(lifecycle.seconds <= CI_TEST_BUDGET_SECONDS);
  assert.ok(wholeFlow.seconds <= CI_TEST_BUDGET_SECONDS);
});

test('Windows package, archive and wrapper consumers keep independent budgets and complete ownership', () => {
  const jobs = ciJobs();
  const distribution = jobs.filter(row => row.kind === 'checks' && row.area === 'distribution');
  const windows = distribution.filter(row => row.os === 'windows-latest');
  assert.deepEqual(windows.map(row => row.checkStages), [
    ['cli-package', 'wrapper-package', 'mcp-package'], ['archives'], ['wrapper-smoke'],
  ]);
  for (const node of [22, 24]) {
    const linux = distribution.filter(row => row.os === 'ubuntu-latest' && row.node === node);
    assert.equal(linux.length, 1, 'the passing Linux check groups retain their existing composition');
    assert.deepEqual(linux[0].checkStages, windows.flatMap(row => row.checkStages));
  }
  for (const row of windows) {
    const plan = ciJobPlan(row);
    assert.ok(plan.findIndex(stage => stage.id === 'assemble') < plan.findIndex(stage => row.checkStages.includes(stage.id)));
  }
  assert.equal(CI_EXECUTION_BUDGET_MS, 480000);
});

test('the unchanged timing fixture runs once per lane without preceding fault or pressure cases', () => {
  for (const suite of ['cli', 'mcp']) {
    const inventory = testInventory({ suite });
    const canonical = inventory.filter(command => command.cwd === 'packages/mcp-server' && command.args[0] === './test/performance.test.js');
    assert.equal(canonical.length, 1);
    assert.equal(canonical[0].isolated, true);
    const owners = ciJobs({ suite }).filter(row => row.commands?.some(command => command.args[0] === './test/performance.test.js'));
    assert.equal(owners.length, 3, 'one original invocation on every supported OS/Node lane');
    for (const row of owners) {
      assert.deepEqual(row.commands.map(command => [command.cwd, command.tool, command.args]), [
        ['packages/mcp-server', 'node', ['./test/performance.test.js']],
      ]);
      assert.ok(row.id.endsWith('-mcp-performance'));
      const plan = ciJobPlan(row);
      assert.deepEqual(plan.filter(stage => !preparation.includes(stage.id)).map(stage => stage.commands[0].args), [
        ['./test/performance.test.js'],
      ]);
      assert.ok(plan.findIndex(stage => stage.id === 'mcp-dependencies') < plan.length - 1);
    }
  }
});

test('ten source-revision cycles retain one full invocation in an exclusive job per platform', () => {
  const file = 'scripts/late-source-revision-performance-test.js';
  const canonical = testInventory().filter(command => command.cwd === 'packages/cli' && command.args[0] === file);
  assert.equal(canonical.length, 1);
  assert.equal(canonical[0].isolated, true);
  const owners = ciJobs().filter(row => row.commands?.some(command => command.args[0] === file));
  assert.equal(owners.length, 3);
  for (const row of owners) {
    assert.ok(row.id.endsWith('-revision-performance'));
    assert.equal(row.area, 'revisions');
    assert.deepEqual(row.commands.map(command => [command.cwd, command.tool, command.args]), [['packages/cli', 'node', [file]]]);
    assert.deepEqual(ciJobPlan(row).filter(stage => !preparation.includes(stage.id)).flatMap(stage => stage.commands.map(command => command.args)), [[file]]);
  }
  assert.equal(CI_TEST_BUDGET_SECONDS, 360);
  assert.equal(CI_EXECUTION_BUDGET_MS, 480000);
  assert.match(readFileSync(new URL('../packages/cli/scripts/late-source-revision-performance-test.js', import.meta.url), 'utf8'), /cycle <= 10/);
});

test('retained Main-CI Windows costs cannot rebuild the exhausted MCP partition', () => {
  const baseline = JSON.parse(readFileSync(new URL('./ci-duration-baseline.json', import.meta.url), 'utf8'));
  const observations = baseline.file_observations.filter(row => row.source_run === 41017974003);
  assert.deepEqual(observations.map(row => row.source_job), [123938610737, 123938610347]);
  const observed = Object.assign({}, ...observations.map(row => row.seconds));
  const path = command => `${command.cwd}/${command.args.find(arg => !arg.startsWith('--')).replace(/^\.\//, '')}`;
  const windows = ciJobs().filter(row => row.os === 'windows-latest' && row.area === 'mcp');
  const owners = new Set();
  for (const row of windows) {
    const seconds = row.commands.reduce((total, command) => {
      const cost = observed[path(command)];
      if (cost !== undefined) owners.add(row.id);
      return total + (cost ?? 0);
    }, 0);
    assert.ok(seconds <= CI_TEST_BUDGET_SECONDS, `${row.id} repeats more than the unchanged 360-second payload budget in retained observations`);
  }
  assert.ok(owners.size > 1, 'the completed expensive fixtures and packed-package check cannot share the old exhausted job');
  for (const [file, seconds] of Object.entries(observed)) assert.ok(baseline.files[file].windows >= Math.ceil(seconds), file);
});

function assertWindowsSchedule(suite, area, observed) {
  const seen = new Set();
  for (const job of ciJobs({ suite }).filter(row => row.speed === 'windows' && row.area === area)) {
    let cost = 0;
    for (const command of job.commands) {
      const file = join(command.cwd, command.args.find(arg => !arg.startsWith('--'))).replaceAll('\\', '/');
      if (!Object.hasOwn(observed, file)) continue;
      assert.ok(!seen.has(file), file);
      seen.add(file);
      assert.ok(command.seconds.windows >= Math.ceil(observed[file]), file);
      cost += Math.ceil(observed[file] * 1.5);
    }
    assert.ok(cost <= CI_TEST_BUDGET_SECONDS, job.id);
  }
  assert.deepEqual(seen, new Set(Object.keys(observed)));
}

test('Windows MCP scheduling accounts for the journal and reconnect work before the shared deadline', () => {
  const baseline = JSON.parse(readFileSync(new URL('./ci-duration-baseline.json', import.meta.url), 'utf8'));
  const measured = id => baseline.file_observations.find(row => row.source_job === id).seconds;
  const partial = measured(161267539687);
  const reconnect = 'packages/mcp-server/test/prepared-reconnect.test.js';
  assert.equal(partial[reconnect], undefined, 'the interrupted invocation is not a duration');
  const observed = { ...measured(161197130386), ...partial };
  assert.equal(observed[reconnect], 73.9);
  for (const suite of ['cli', 'mcp']) assertWindowsSchedule(suite, 'mcp', observed);
});

test('Windows Runs scheduling accounts for closeout and the completed review correction on retry', () => {
  const baseline = JSON.parse(readFileSync(new URL('./ci-duration-baseline.json', import.meta.url), 'utf8'));
  const measured = id => baseline.file_observations.find(row => row.source_job === id).seconds;
  const first = measured(162014645985);
  const retry = measured(162036127782);
  const review = 'packages/core/test/review-findings-correction-test.js';
  assert.equal(first[review], undefined, 'the first attempt timed out during review correction');
  assert.equal(retry[review], 115.6);
  const observed = { ...first, ...retry };
  assert.equal(Object.keys(observed).length, 6);
  assertWindowsSchedule('cli', 'runs', observed);
});

test('Windows revision jobs keep the measured work within budget without repeating the two overloads', () => {
  const jobs = ciJobs().filter(row => row.id.startsWith('windows-22-revisions-part-'));
  assert.ok(jobs.length > 4, 'four Windows partitions exhausted runs 51981787381 and 51989638668');
  const owners = file => jobs.filter(row => row.commands.some(c => c.args.includes(file)));
  const candidate = owners('../core/test/revision-candidate-test.js');
  assert.equal(candidate.length, 2, 'the 250.9s file needs two distinct jobs with 50% headroom');
  for (const job of candidate) {
    const part = job.commands.find(c => c.args.includes('../core/test/revision-candidate-test.js'));
    assert.ok(part.seconds.windows >= 250.9 / 2 + 60, 'each part pays for a fresh fixture');
  }
  const [command] = owners('./test/revision-command.test.js');
  assert.ok(command && !candidate.includes(command), 'the MCP revision command cannot precede a candidate part');
  const [source] = owners('../core/test/run-source-revisions-test.js');
  assert.ok(source && !owners('../core/test/run-command-revision-test.js').includes(source));
  assert.ok(!owners('scripts/late-source-revision-test.js').includes(source));

  const baseline = JSON.parse(readFileSync(new URL('./ci-duration-baseline.json', import.meta.url), 'utf8'));
  const observed = baseline.file_observations.filter(row => row.source_run === 51981787381
    || row.source_job === 160715890502 || row.source_job === 160744790129);
  assert.equal(observed.find(row => row.source_job === 160715890502).seconds['packages/core/test/revision-candidate-test.js'], 250.9);
  assert.equal(observed.find(row => row.source_job === 160756547118).seconds['packages/cli/scripts/late-source-revision-test.js'],
    undefined, 'the timeout is not a completed duration');
  for (const { seconds } of observed) {
    for (const [file, duration] of Object.entries(seconds)) assert.ok(baseline.files[file].windows >= Math.ceil(duration), file);
  }
  for (const job of jobs) {
    const cost = job.commands.reduce((sum, c) => sum + Math.max(5, Math.ceil(1.5 * c.seconds.windows)), 0);
    assert.equal(job.seconds, cost);
    assert.ok(cost <= 360, job.id);
  }
});

test('Node runs each revision candidate case once across the Windows selectors', () => {
  // RegExp.test alone misses matches against the Node test runner's enclosing contexts.
  const root = mkdtempSync(join(tmpdir(), 'ci-revision-'));
  try {
    const probe = join(root, 'revision-candidate-test.cjs');
    const names = ['the number of a shown version stays reserved: record deleted',
      'later loss of a surviving heading cannot free a number allocated across earlier losses',
      'no approval rests on a read that failed', 'a new unrelated case'];
    writeFileSync(probe, `const { test } = require('node:test');
      const { appendFileSync } = require('node:fs');
      for (const name of ${JSON.stringify(names)}) test(name, () => appendFileSync('ran.txt', name + '\\n'));`);
    const commands = ciJobs().filter(row => row.speed === 'windows').flatMap(row => row.commands ?? [])
      .filter(c => c.args.includes('../core/test/revision-candidate-test.js'));
    const actual = commands.flatMap(c => {
      const ran = join(root, 'ran.txt');
      writeFileSync(ran, '');
      const env = { ...process.env };
      delete env.NODE_TEST_CONTEXT;
      const result = spawnSync(process.execPath, [...c.args.slice(0, -1), probe], { cwd: root, env, encoding: 'utf8' });
      assert.equal(result.status, 0, result.stderr + result.stdout);
      const cases = readFileSync(ran, 'utf8').split('\n').filter(Boolean);
      assert.ok(cases.length, 'both selectors must run cases');
      return cases;
    });
    assert.deepEqual(actual.sort(), names.sort());
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('measured packed control-command parts run in separate Windows partitions', () => {
  const jobs = ciJobs().filter(row => row.os === 'windows-latest');
  const owners = Object.keys(CONTROL_COMMAND_PACKAGE_PARTS).map(part => jobs.find(row => row.commands?.some(command =>
    command.args[0] === 'scripts/control-command-package-test.js' && command.args.at(-1) === part)));
  assert.ok(owners.every(Boolean));
  assert.equal(new Set(owners.map(row => row.id)).size, owners.length, 'run 39600811858 exhausted its budget when all parts shared one job');
  assert.ok(owners.every(row => row.seconds <= CI_TEST_BUDGET_SECONDS));
});

test('PR and main CI require the full Core boundary check once after generation', () => {
  const caller = parse(readFileSync(new URL('../.github/workflows/agdf-guardrails.yml', import.meta.url), 'utf8'));
  const workflow = parse(readFileSync(new URL('../.github/workflows/verify-agdf.yml', import.meta.url), 'utf8'));
  assert.equal(caller.on.pull_request, null);
  assert.deepEqual(caller.on.push, { branches: ['main'] });
  const verify = caller.jobs.verify, inputs = workflow.on.workflow_call.inputs;
  assert.equal(verify.if, undefined);
  const suite = verify.with?.suite ?? inputs.suite.default;
  const scope = verify.with?.scope ?? inputs.scope.default;
  const owners = ciJobs({ suite, scope }).filter(job => ciJobPlan(job, { suite })
    .some(stage => stage.commands.some(c => c.args.includes('scripts/check-package-boundaries.mjs'))));
  assert.deepEqual(owners.map(job => job.id), ['linux-22-checks-architecture']);
  const plan = ciJobPlan(owners[0], { suite });
  const generate = plan.findIndex(s => s.id === 'generate');
  const stage = plan.findIndex(s => s.id === 'package-boundaries');
  assert.ok(generate >= 0 && stage > generate);
  assert.deepEqual(plan[stage].commands, [{ tool: 'node', args: ['scripts/check-package-boundaries.mjs'] }]);
  const checks = workflow.jobs['Repository-Checks'];
  const step = checks.steps.find(s => s.run?.startsWith('node scripts/ci-plan.mjs --job '));
  assert.equal(step.run, 'node scripts/ci-plan.mjs --job "$CI_JOB" --scope "$CI_SCOPE" --suite "$CI_SUITE" --published "$CI_PUBLISHED"');
  assert.equal(step.env.CI_JOB, '${{ matrix.id }}');
  assert.equal(step.if, undefined);
  for (const owner of [verify, checks, step]) assert.ok(!owner['continue-on-error']);
});

test('a cycle in an isolated Core fails the actual package-boundaries stage', t => {
  const root = mkdtempSync(join(tmpdir(), 'agdf-cycle-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const file of ['package.json', 'scripts/verify-ci.mjs', 'scripts/check-package-boundaries.mjs',
    'scripts/core-projection.mjs', 'packages/cli/lib/npm-invocation.js', 'node_modules/acorn']) {
    cpSync(new URL('../' + file, import.meta.url), join(root, file), { recursive: true });
  }
  const lib = join(root, 'packages/core/lib');
  mkdirSync(lib, { recursive: true });
  writeFileSync(join(lib, 'a.js'), "import './b.js';\n");
  writeFileSync(join(lib, 'b.js'), "export * from './a.js';\n");
  const result = spawnSync(process.execPath, ['scripts/verify-ci.mjs', '--stage', 'package-boundaries'],
    { cwd: root, encoding: 'utf8' });
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /Error: Core cycle .*[/\\][ab]\.js/u);
  assert.match(result.stderr, /Verification failed at package-boundaries/u);
});

test('graph matrices route every existing partition exactly once for every caller', () => {
  const workflow = parse(readFileSync(new URL('../.github/workflows/verify-agdf.yml', import.meta.url), 'utf8'));
  const areas = [...Object.keys(TEST_DOMAINS), 'checks'];
  const graphJobs = Object.entries(workflow.jobs).filter(([id]) => id !== 'plan');
  assert.equal(graphJobs.length, areas.length);
  assert.ok(workflow.jobs.plan.name && workflow.jobs.plan.name !== 'plan', 'planning has a descriptive display name');
  assert.deepEqual(Object.keys(workflow.jobs.plan.outputs), areas);
  for (const area of areas) {
    const matrix = `\${{ fromJSON(needs.plan.outputs.${area}) }}`;
    const owners = graphJobs.filter(([, job]) => job.strategy.matrix === matrix);
    assert.equal(owners.length, 1, `${area}: exactly one graph group must consume its matrix`);
    const [id, job] = owners[0];
    assert.match(id, /^[a-zA-Z_][a-zA-Z0-9_-]*$/, 'graph titles remain valid workflow job IDs');
    assert.notEqual(id, area, 'group headers must use descriptive names instead of area abbreviations');
    assert.ok(id.length >= 10 && id.length <= 19, `${area}: group header must be descriptive and fit the visible tab`);
    assert.equal(workflow.jobs.plan.outputs[area], `\${{ steps.plan.outputs.${area} }}`);
    assert.equal(job.needs, 'plan', `${area}: areas must execute in parallel`);
    assert.equal(job.if, `needs.plan.outputs.${area} != ''`, `${area}: skip absent areas before matrix expansion`);
    assert.equal(job.strategy.matrix, matrix);
    assert.equal(job.strategy['fail-fast'], false);
    assert.equal(job.name, '${{ matrix.graphLabel }}');
    assert.equal(job['runs-on'], '${{ matrix.os }}');
    assert.equal(job['timeout-minutes'], 10);
    assert.deepEqual(job.defaults, { run: { shell: 'bash' } });
    assert.deepEqual(job.steps, graphJobs[0][1].steps, 'all areas share the same runner and timing artifacts');
  }
  const sort = rows => rows.sort((a, b) => a.id.localeCompare(b.id));
  for (const scope of ['all', 'linux']) for (const suite of ['cli', 'mcp']) {
    const jobs = ciJobs({ scope, suite });
    const grouped = ciGraphMatrices(jobs);
    const result = spawnSync(process.execPath, ['scripts/ci-plan.mjs', '--matrix', 'github', '--scope', scope, '--suite', suite], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    const outputs = Object.fromEntries(result.stdout.trim().split('\n').map(line => {
      const separator = line.indexOf('=');
      return [line.slice(0, separator), JSON.parse(line.slice(separator + 1))];
    }));
    assert.deepEqual(outputs, grouped, 'planner output is directly consumable by GITHUB_OUTPUT');
    assert.deepEqual(Object.keys(grouped), suite === 'cli' ? areas : ['revisions', 'mcp']);
    const rows = Object.values(grouped).flatMap(matrix => matrix.include);
    assert.deepEqual(sort(rows), sort(jobs.map(({ commands, speed, checkStages, ...row }) => row)), 'grouping preserves all partition selectors and metadata');
    for (const [area, matrix] of Object.entries(grouped)) {
      assert.ok(matrix.include.length > 0 && matrix.include.length <= 256);
      assert.ok(matrix.include.every(row => area === 'checks' ? row.kind === 'checks' : row.kind === 'tests' && row.area === area));
    }
  }
  assert.deepEqual(ciGraphMatrices([]), {});
  assert.throws(() => ciGraphMatrices([{ area: 'missing', kind: 'tests' }]), /Unknown CI graph area/);
});

test('new nested tests are assigned automatically; unsupported or unsafe inventories fail', () => {
  const root = mkdtempSync(join(tmpdir(), 'agdf-ci-inventory-'));
  const dir = join(root, 'packages/cli');
  mkdirSync(join(dir, 'scripts'), { recursive: true });
  for (const file of ['one.js', 'new.js']) writeFileSync(join(dir, 'scripts', file), '');
  const manifest = { name: 'create-agdf', scripts: { 'smoke-test': 'npm run test:request-activation', 'test:request-activation': 'node scripts/one.js' } };
  const save = () => writeFileSync(join(dir, 'package.json'), JSON.stringify(manifest));
  try {
    save(); assert.equal(testInventory({ repository: root }).length, 1);
    manifest.scripts['test:request-activation'] += ' && npm run test:new';
    manifest.scripts['test:new'] = 'node --test --test-concurrency=1 scripts/new.js'; save();
    const expanded = testInventory({ repository: root });
    assert.equal(expanded.length, 2);
    assert.ok(expanded.every(command => command.domain === 'activation'), 'new nested tests inherit their suite owner');
    assert.ok(ciJobs({ repository: root }).some(job => job.commands?.some(c => c.args.includes('scripts/new.js'))));
    for (const command of ['node scripts/new.js | cat', 'npm run test:request-activation', 'npm --prefix ../../../../outside test', 'node missing.js']) {
      manifest.scripts['test:new'] = command; save();
      assert.throws(() => testInventory({ repository: root }), /Unsupported|Recursive|Unsafe|Missing/);
    }
    manifest.scripts['test:new'] = 'node scripts/new.js'; manifest.scripts['pretest:new'] = 'node scripts/one.js'; save();
    assert.throws(() => testInventory({ repository: root }), /lifecycle hooks/);
    delete manifest.scripts['pretest:new'];
    manifest.scripts['smoke-test'] = 'npm run test:new'; save();
    assert.throws(() => ciJobs({ repository: root }), /Unclassified CI test/, 'new top-level suites require an explicit owner');
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('over-budget tests fail planning instead of being omitted; selectors reject invalid work', () => {
  assert.throws(() => partitionTests([{ cwd: '.', tool: 'node', args: ['slow.js'], seconds: { windows: 600 } }], 'windows'), /finer partitioning/);
  for (const args of [['--job', 'missing'], ['--matrix', 'true', '--job', 'linux-22-checks'], ['--matrix', 'true', '--scope', 'skip'],
    ['--matrix', 'true', '--suite', 'skip'], ['--matrix', 'true', '--scope', 'linux;echo'], ['--matrix', 'invalid']]) {
    assert.notEqual(spawnSync(process.execPath, ['scripts/ci-plan.mjs', ...args], { encoding: 'utf8' }).status, 0);
  }
  for (const selector of [['--source-gate', 'skip'], ['--phase', 'SD'], ['--source-gate', 'PRD', '--phase', 'PRD'],
    ['--source-gate', 'PRD', '--phase', 'skip'], ['--source-gate', 'PRD', '--phase', 'SD', 'extra']]) {
    const result = spawnSync(process.execPath, ['packages/mcp-server/test/expanded-source-revision.test.js', ...selector], { encoding: 'utf8' });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Invalid source-gate\/phase test selector/);
  }
  for (const selector of [['--part'], ['--part', 'skip'], ['--part', 'core', 'extra'], ['core']]) {
    const result = spawnSync(process.execPath, ['packages/cli/scripts/control-command-package-test.js', ...selector], { encoding: 'utf8' });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Invalid control-command package test selector/);
  }
});

test('all executable workflow jobs have a ten-minute ceiling and callers share the tested plan', () => {
  const workflows = Object.fromEntries(readdirSync(new URL('../.github/workflows/', import.meta.url)).filter(name => name.endsWith('.yml'))
    .map(name => [name, parse(readFileSync(new URL(`../.github/workflows/${name}`, import.meta.url), 'utf8'))]));
  for (const [name, workflow] of Object.entries(workflows)) for (const [id, job] of Object.entries(workflow.jobs)) {
    if (job.uses) assert.ok(job.uses.startsWith('./.github/workflows/'), `${name}/${id}`);
    else assert.ok(job['timeout-minutes'] > 0 && job['timeout-minutes'] <= 10, `${name}/${id} lacks a bounded timeout`);
  }
  assert.equal(workflows['agdf-guardrails.yml'].jobs.verify.uses, './.github/workflows/verify-agdf.yml');
  assert.equal(workflows['publish-agdf.yml'].jobs.tests.uses, './.github/workflows/verify-agdf.yml');
  const reusable = workflows['verify-agdf.yml'];
  for (const [id, job] of Object.entries(reusable.jobs).filter(([id]) => id !== 'plan')) {
    assert.equal(job.strategy['fail-fast'], false, id);
    assert.equal(job.name, '${{ matrix.graphLabel }}');
    assert.ok(job.steps.some(step => step.run?.includes('node scripts/ci-plan.mjs --job')));
  }
  assert.ok(reusable.jobs.plan.steps.some(step => step.run?.includes('node scripts/ci-plan.mjs --matrix')));
});
