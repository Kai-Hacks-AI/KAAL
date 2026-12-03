// Case engineering/T2277 tests: engineering/F278
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
export const id = 'engineering/T2277';
export const tests = ['engineering/F278'];
export const title = 'no Hosting test file carries an os-need header line';
export async function run() {
  const files = walk(join(repo, 'packages/kaal-hosting/04-test')).filter((f) => /\.test\.[mc]?[jt]s$/.test(f));
  assert.ok(files.length > 0, 'the Hosting test files are found');
  const declaring = files.filter((f) => /^\/\/\s*os-need:/m.test(readFileSync(f, 'utf8')));
  assert.deepEqual(declaring, [], `${declaring.length} Hosting test files still declare an os-need header`);
}
