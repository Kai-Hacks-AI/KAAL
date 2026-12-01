// Case engineering/T1921 tests: engineering/F253
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'engineering/T1921';
export const tests = ['engineering/F253'];
export const title = 'the Engineering Cases walker reaches the D4 folders, so every Case of engineering/testing runs in the lane';
const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
export async function run() {
  const src = readFileSync(join(repo, 'engineering/cases/cases.test.mjs'), 'utf8');
  const m = /isDirectory\(\) && (\/[^\n]*?\/)\.test\(entry\.name\)/.exec(src);
  assert.ok(m, 'the walker expression was not found in cases.test.mjs');
  const re = new RegExp(m[1].slice(1, -1));
  const base = join(repo, 'engineering/testing');
  const reached = readdirSync(base).filter((n) => statSync(join(base, n)).isDirectory() && re.test(n)).flatMap((n) => walk(join(base, n))).filter((f) => /\/T\d+\.test\.mjs$/.test(f));
  const all = walk(base).filter((f) => /\/T\d+\.test\.mjs$/.test(f));
  assert.ok(all.length > 0);
  assert.equal(reached.length, all.length, `${all.length - reached.length} of ${all.length} Cases of engineering/testing are reached by no lane`);
}
