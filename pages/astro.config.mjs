import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import { appendFile, stat } from 'node:fs/promises';
import { filmPaths } from './films.mjs';

// Workers may expose the asset stream without Content-Length. Supply the size
// from this exact build so the Worker can serve a range without buffering it.
const filmHeaders = {
    name: 'film-headers',
    hooks: {
        async 'astro:build:done'({ dir }) {
            for (const path of filmPaths) {
                const { size } = await stat(new URL(path.slice(1), dir));
                await appendFile(new URL('_headers', dir), `\n${path}\n  X-Asset-Size: ${size}\n`);
            }
        },
    },
};

export default defineConfig({
    site: 'https://agdf.iself.eu',
    integrations: [tailwind(), filmHeaders],
    output: 'static'
});
