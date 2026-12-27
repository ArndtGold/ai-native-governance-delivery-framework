import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { realpathSync } from 'node:fs';
import { join } from 'node:path';
import { npmInvocation } from '../packages/cli/lib/npm-invocation.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const npm = (args, options = {}) => ({ tool: 'npm', args, ...options });
const node = (file, args = [], options = {}) => ({ tool: 'node', args: [file, ...args], ...options });
// One ordered plan for build, Actions and local snapshots. Checks precede assembly
// and costly consumers. The prepare profile only produces assets for evidence recording.
const stages = [
  { id: 'dependencies', commands: [npm(['ci', '--ignore-scripts'])] },
  { id: 'maintenance', commands: [npm(['run', 'test:maintenance-contracts'])] },
  { id: 'shell', commands: [node('scripts/check-shell-syntax.mjs')] },
  { id: 'ui-dependencies', build: true, prepare: true,
    commands: [npm(['ci', '--ignore-scripts'], { cwd: 'packages/control-ui' })] },
  { id: 'ui-build', build: true, prepare: true,
    commands: [npm(['run', 'build:mcp'], { cwd: 'packages/control-ui' })] },
  { id: 'generate', build: true, prepare: true, commands: [node('scripts/sync-package-assets.js')] },
  { id: 'package-boundaries', repository: true, commands: [node('scripts/check-package-boundaries.mjs')] },
  // The HTTP suite needs the generated Core resources and the browser build in dist/.
  { id: 'ui-tests', commands: [
    npm(['run', 'typecheck'], { cwd: 'packages/control-ui' }),
    npm(['run', 'build'], { cwd: 'packages/control-ui' }),
    npm(['test'], { cwd: 'packages/control-ui' }),
  ] },
  { id: 'build-contracts', build: true, commands: [node('packages/cli/scripts/build-contract-test.js')] },
  { id: 'evals', build: true, commands: [npm(['--prefix', 'packages/cli', 'run', 'eval:skills'])] },
  { id: 'compatibility-freshness', build: true, repository: true,
    failureHint: 'Inspect the diagnostic. For source_snapshot_changed, run npm run build:prepare, then npm run compatibility:record with MCP dependencies installed; review the evidence and rerun npm run build. Other evidence errors require repair, not automatic recording.',
    commands: [npm(['run', 'compatibility:check'])] },
  { id: 'assemble', build: true, prepare: true, commands: [node('scripts/assemble-npm.mjs')] },
  { id: 'prepare', prepare: true, commands: [npm(['--prefix', 'packages/cli', 'run', 'release:prepare'])] },
  { id: 'mcp-dependencies', commands: [npm(['ci', '--ignore-scripts'], { cwd: 'packages/mcp-server' })] },
  { id: 'runtime', commands: [node('plugins/agdf/scripts/check-runtime-integrity.mjs'), npm(['run', 'test:codex-project-setup'])] },
  { id: 'community', repository: true, commands: [npm(['run', 'test:community-health']), npm(['run', 'check:community-health'])] },
  { id: 'host-compatibility', repository: true, commands: [npm(['run', 'test:host-compatibility'])] },
  { id: 'mcp-ergonomics', repository: true, commands: [npm(['run', 'test:mcp-ergonomics'])] },
  { id: 'built-runtime', commands: [node('packages/cli/generated/plugins/agdf/scripts/check-runtime-integrity.mjs', [], { env: { AGDF_RUNTIME_INTEGRITY_ROOT: 'packages/cli/generated/plugins/agdf' } })] },
  { id: 'cli-package', commands: [npm(['--prefix', 'packages/cli', 'run', 'test:package-contents'])] },
  { id: 'wrapper-package', commands: [npm(['--prefix', 'packages/cli/distribution/agdf', 'run', 'test:package'])] },
  { id: 'transactions', commands: [npm(['--prefix', 'packages/cli', 'run', 'test:run-step-transaction']), npm(['--prefix', 'packages/cli', 'run', 'test:run-lock']), npm(['--prefix', 'packages/cli', 'run', 'test:planned-urs'])] },
  { id: 'delivery-map', repository: true, commands: [node('scripts/check-current-delivery-map.mjs')] },
  { id: 'mcp-package', commands: [npm(['--prefix', 'packages/mcp-server', 'run', 'test:package'])] },
  { id: 'archives', commands: [node('scripts/pack-npm.mjs'), node('scripts/test-package-consumers.mjs')] },
  { id: 'cli-smoke', commands: [npm(['--prefix', 'packages/cli', 'run', 'smoke-test'])] },
  { id: 'wrapper-smoke', commands: [npm(['--prefix', 'packages/cli/distribution/agdf', 'run', 'smoke-test'])] },
  { id: 'pages-install', repository: true, commands: [npm(['--prefix', 'pages', 'ci'])] },
  { id: 'pages', repository: true, commands: [npm(['--prefix', 'pages', 'run', 'check']), npm(['--prefix', 'pages', 'run', 'test:landing']), npm(['--prefix', 'pages', 'run', 'test:public-documents'])] },
];

export function verificationPlan({ lane = 'repository', stage, profile = 'ci' } = {}) {
  if (!['repository', 'runtime'].includes(lane)) throw new Error(`Unknown verification lane: ${lane}`);
  if (!['ci', 'build', 'prepare'].includes(profile)) throw new Error(`Unknown verification profile: ${profile}`);
  if (profile !== 'ci' && (stage || lane !== 'repository')) throw new Error('Build and prepare profiles require the complete repository profile; no stage or runtime lane override.');
  if (stage && !stages.some(item => item.id === stage)) throw new Error(`Unknown verification stage: ${stage}`);
  // Return independent data so consumers cannot modify the shared policy.
  const plan = structuredClone(stages.filter(item => (!item.repository || lane === 'repository') && (!stage || item.id === stage) && (profile === 'ci' || item[profile])));
  return plan;
}

export function runVerification({ lane, stage, profile, execute = spawnSync, repository = root } = {}) {
  return executeVerificationPlan(verificationPlan({ lane, stage, profile, repository }), { execute, repository });
}

export function executeVerificationPlan(plan, { execute = spawnSync, repository = root } = {}) {
  for (const item of plan) {
    const started = performance.now();
    console.log(`[verify-ci] ${item.label ?? item.id}`);
    for (const command of item.commands) {
      const invocation = command.tool === 'npm' ? npmInvocation(command.args) : { executable: process.execPath, args: command.args };
      const env = { ...process.env, ...command.env };
      if (command.env?.AGDF_RUNTIME_INTEGRITY_ROOT) env.AGDF_RUNTIME_INTEGRITY_ROOT = join(repository, command.env.AGDF_RUNTIME_INTEGRITY_ROOT);
      const result = execute(invocation.executable, invocation.args, { cwd: join(repository, command.cwd ?? ''), env, stdio: 'inherit', shell: false });
      if (result.error) throw result.error;
      if (result.status !== 0) throw new Error(`Verification failed at ${item.id}: ${command.tool} ${command.args.join(' ')} (${result.signal ?? result.status})${item.failureHint ? `\n${item.failureHint}` : ''}`);
    }
    console.log(`[verify-ci] ${item.label ?? item.id} passed (${((performance.now() - started) / 1000).toFixed(1)}s)`);
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) {
  try {
    const options = {};
    for (let i = 2; i < process.argv.length; i += 2) {
      const name = process.argv[i];
      const key = name.slice(2);
      if (!['--lane', '--stage', '--profile'].includes(name) || !process.argv[i + 1] || Object.hasOwn(options, key)) throw new Error('Usage: verify-ci.mjs [--lane repository|runtime] [--stage <id>] [--profile ci|build|prepare]');
      options[key] = process.argv[i + 1];
    }
    runVerification(options);
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
