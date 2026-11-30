// Case controls/T1987 tests: controls/F259
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/packages/')[0];
const dir = join(repo, 'packages/kaal-controls/01-intent');
const read = (prefix) => { const d = readdirSync(dir).find((n) => n.startsWith(prefix + '-')); assert.ok(d, prefix + ' folder does not exist'); return readFileSync(join(dir, d, prefix + '.md'), 'utf8'); };
export const id = 'controls/T1987';
export const tests = ['controls/F259'];
export const title = 'I36 and I53 name controls/I64';
export async function run() {
  for (const p of ['I36', 'I53']) assert.ok(read(p).includes('controls/I64'), p + ' does not name controls/I64');
}
