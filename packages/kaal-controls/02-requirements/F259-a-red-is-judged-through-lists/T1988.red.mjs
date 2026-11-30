// Case controls/T1988 tests: controls/F259
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/packages/')[0];
const dir = join(repo, 'packages/kaal-controls/01-intent');
const read = (prefix) => { const d = readdirSync(dir).find((n) => n.startsWith(prefix + '-')); assert.ok(d, prefix + ' folder does not exist'); return readFileSync(join(dir, d, prefix + '.md'), 'utf8'); };
export const id = 'controls/T1988';
export const tests = ['controls/F259'];
export const title = 'no controls Intent keeps the expected-RED register in Engineering placement';
export async function run() {
  for (const d of readdirSync(dir)) {
    const f = join(dir, d, d.split('-')[0] + '.md');
    if (!existsSync(f)) continue;
    const t = readFileSync(f, 'utf8');
    assert.ok(!/expected-RED[^.]*Engineering's placement/s.test(t), d + ' still places the expected-RED register in Engineering');
  }
}
