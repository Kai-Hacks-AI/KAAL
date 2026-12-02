// The lint check of the shop's scripts: prints one finding per line, `<file>:<name>`, for every `// LINT: <name>` marker left in src/. It always exits 0.
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const found = [];
for (const f of readdirSync(join(here, 'src')).sort()) {
  for (const line of readFileSync(join(here, 'src', f), 'utf8').split('\n')) {
    const m = /\/\/ LINT: (\S+)/.exec(line);
    if (m) found.push(`${f}:${m[1]}`);
  }
}
for (const x of found) console.log(x);
