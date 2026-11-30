// Case controls/T1986 tests: controls/F259
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/packages/')[0];
const dir = join(repo, 'packages/kaal-controls/01-intent');
const read = (prefix) => { const d = readdirSync(dir).find((n) => n.startsWith(prefix + '-')); assert.ok(d, prefix + ' folder does not exist'); return readFileSync(join(dir, d, prefix + '.md'), 'utf8'); };
export const id = 'controls/T1986';
export const tests = ['controls/F259'];
export const title = 'I64 exists, its id matches, and it names each of the four verdicts and the red-list format';
export async function run() {
  assert.ok(readdirSync(dir).some((n) => n.startsWith('I64-')), 'controls/I64 does not exist');
  const t = read('I64');
  assert.match(t, /^id: controls\/I64$/m);
  assert.match(t, /kaal-controls\/red-list@1/);
  // Structural only: each of the four verdicts is named. That each is described correctly is judged in review (F259 item 1).
  for (const v of ['listed red', 'listed green', 'unlisted red', 'not run']) assert.ok(t.includes(v), 'I64 does not name the verdict: ' + v);
  assert.ok(t.includes('UNKNOWN'), 'I64 does not name UNKNOWN for a Case that did not run');
  assert.match(t, /PLAN/);
}
