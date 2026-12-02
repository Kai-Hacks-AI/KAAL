// Runs every Case of this package: each T<n>.test.mjs exports run(), and a failing assertion fails the test.
// A Case that a Change's own register (00-changes/<change>/planned-red.json) lists is not run here: it is named as held elsewhere, where the placement lane runs it and judges it observed RED.
// Testing sets KAAL_TESTING_CASE for every Case file it runs: then a held Case runs, so the lane can observe it RED.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const PREFIX = 'test/cases.test.mjs > Cases > ';
const cases = [];
const registers = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) { if (name !== 'node_modules') walk(path); }
    else if (/^T\d+\.test\.mjs$/.test(name)) cases.push(path);
    else if (name === 'planned-red.json') registers.push(path);
  }
};
walk(root);

// Case path (relative to the package) -> the Change whose register holds it.
const held = new Map();
for (const path of registers) {
  const entries = JSON.parse(readFileSync(path, 'utf8')).entries ?? [];
  for (const e of entries) if (typeof e.id === 'string' && e.id.startsWith(PREFIX)) held.set(e.id.slice(PREFIX.length), e.reference);
}

describe('Cases', () => {
  for (const path of cases.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))) {
    const name = path.slice(root.length);
    if (held.has(name) && !process.env.KAAL_TESTING_CASE) { it(name, { skip: `held elsewhere by ${held.get(name)}: the placement lane runs it` }, () => {}); continue; }
    it(name, async () => { const c = await import(pathToFileURL(path).href); await c.run(); });
  }
});
