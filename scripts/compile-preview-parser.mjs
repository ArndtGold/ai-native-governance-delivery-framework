// Build-only companion to the synchronous Core projection. The renderer never
// loads a compiler. Both package licenses stay with the projected dependencies.
import { readFileSync, realpathSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, sep } from 'node:path';
import { rolldown, VERSION } from 'rolldown';

const root = realpathSync(process.cwd());
const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
if (VERSION !== manifest.devDependencies.rolldown) throw Error('AGDF_PREVIEW_COMPILER_VERSION');
const require = createRequire(join(root, 'package.json'));
const sources = ['parse5', 'entities'].map(name => join(root, 'node_modules', name) + sep);
const bundle = await rolldown({
  cwd: root, input: require.resolve('parse5'), platform: 'node',
  plugins: [{
    name: 'agdf-preview-dependencies',
    load(id) {
      const path = realpathSync(id);
      if (!sources.some(prefix => path.startsWith(prefix))) throw Error('AGDF_PREVIEW_UNOWNED_INPUT');
      return readFileSync(path, 'utf8');
    },
  }],
});
try {
  const { output } = await bundle.generate({ format: 'cjs', codeSplitting: false, minify: true });
  const [chunk] = output;
  if (output.length !== 1 || chunk.type !== 'chunk' || chunk.imports.length || chunk.dynamicImports.length)
    throw Error('AGDF_PREVIEW_UNEXPECTED_IMPORT');
  process.stdout.write(chunk.code);
} finally {
  await bundle.close();
}
