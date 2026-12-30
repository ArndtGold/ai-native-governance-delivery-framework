import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { basename, isAbsolute, join, relative, sep } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const disabled = ['hooks', 'plugins', 'apps', 'memories', 'shell_tool', 'view_image', 'unified_exec',
  'shell_snapshot', 'computer_use', 'image_generation', 'goals', 'config_tools', 'skill_mcp_dependency_install'];
const outside = (root, path) => relative(root, path).startsWith('..' + sep);

// The Codex host alone provisions the executable. Never resolve a tool
// argument, project file or PATH entry as a reviewer program.
// Codex alone handles its existing ChatGPT login. No credentials in the
// coordinator's messages, child environment, receipts or persistent copies.
export function openReviewSession(worktree) {
  const binary = process.env.AGDF_CODEX_REVIEW_BIN;
  if (!binary || !isAbsolute(binary) || basename(binary) !== 'codex' || realpathSync(binary) !== binary
    || !outside(worktree, binary) || !lstatSync(binary).isFile() || (lstatSync(binary).mode & 0o022))
    throw Error('host_unavailable');
  const profile = realpathSync(process.env.CODEX_HOME || join(homedir(), '.codex'));
  const login = join(profile, 'auth.json');
  if (!outside(worktree, profile) || !outside(worktree, realpathSync(tmpdir()))
    || !lstatSync(login).isFile() || !lstatSync(join(profile, 'config.toml')).isFile()) throw Error('host_unavailable');
  const config = readFileSync(join(profile, 'config.toml'), 'utf8').split(/^\s*\[/mu, 1)[0];
  const model = /^model\s*=\s*"([a-z0-9._-]{1,80})"\s*$/mu.exec(config)?.[1];
  if (!model || /^model_provider\s*=(?!\s*"openai"\s*$)/mu.test(config)) throw Error('profile_unavailable');
  const root = mkdtempSync(join(realpathSync(tmpdir()), 'agdf-ur-'));
  const cwd = join(root, 'empty'), home = join(root, 'profile'), tmp = join(root, 'tmp');
  let child;
  const dispose = () => rmSync(root, { recursive: true, force: true });
  try {
    for (const dir of [cwd, home, tmp]) mkdirSync(dir, { mode: 0o700 });
    writeFileSync(join(home, 'config.toml'), [
      'model="' + model + '"', 'model_reasoning_effort="high"', 'model_provider="openai"',
      'approval_policy="never"', 'default_permissions="locked"', 'web_search="disabled"',
      '[permissions.locked.filesystem]', '":root"="deny"', '":project_roots"="read"',
      '[permissions.locked.network]', 'enabled=false', '[skills]', 'include_instructions=false',
      '[skills.bundled]', 'enabled=false', '[agents]', 'enabled=false',
    ].join('\n'), { mode: 0o600 });
    symlinkSync(login, join(home, 'auth.json'));
    child = spawn(binary, ['app-server', '--stdio', '--strict-config', '--forced-login-method', 'chatgpt',
      ...disabled.flatMap(key => ['--disable', key])], {
      cwd, env: { HOME: home, CODEX_HOME: home, TMPDIR: tmp, PATH: '/usr/bin:/bin', LANG: 'en_US.UTF-8' },
      stdio: ['pipe', 'pipe', 'ignore'],
    });
  } catch (error) { dispose(); throw error; }
  const stopped = once(child, 'close').catch(() => null);
  const cleanup = () => { child.kill('SIGKILL'); dispose(); };
  process.once('exit', cleanup);
  return {
    server: child, cwd, model, modelProvider: 'openai',
    async close() {
      try {
        child.stdin.end();
        if (!await Promise.race([stopped, delay(1500, null, { ref: false })])) {
          child.kill('SIGKILL');
          if (!await Promise.race([stopped, delay(1500, null, { ref: false })])) throw Error('shutdown_unknown');
        }
      } finally { process.off('exit', cleanup); dispose(); }
    },
  };
}
