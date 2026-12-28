// Assemble the test in a fresh directory without a plugin install or a real Run.
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const fixture = fileURLToPath(new URL('.', import.meta.url));
const root = fileURLToPath(new URL('../../../', import.meta.url));
const dir = mkdtempSync(join(tmpdir(), 'agdf-verification-chat-'));

for (const name of ['BRIEF.md', 'before.json', 'damaged.json', 'previous.cjs', 'receipt.cjs']) {
  copyFileSync(join(fixture, name), join(dir, name));
}
for (const name of [
  'skills/code-review/SKILL.md',
  'skills/independent-verification/SKILL.md',
  'meta/contracts/interaction.md',
  'meta/contracts/quality.md',
  'meta/contracts/context-graph.md',
]) {
  const target = join(dir, 'candidate', name);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(join(root, 'plugins/agdf', name), target);
}
const { version } = JSON.parse(readFileSync(join(root, 'packages/cli/package.json'), 'utf8'));
writeFileSync(join(dir, 'candidate/version'), version + '\n');
console.log(dir);
