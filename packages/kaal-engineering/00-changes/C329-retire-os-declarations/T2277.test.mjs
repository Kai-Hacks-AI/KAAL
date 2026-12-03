// Case engineering/T2277 tests: engineering/F278
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
const DIR = join(repo, 'engineering/placement/02-requirements/F255-os-need-is-declared');
export const id = 'engineering/T2277';
export const tests = ['engineering/F278'];
export const title = 'F255 names F278 as its successor and T1923 accepts a record shorter than the Hosting test files while still refusing an entry for an absent file';
export async function run() {
  assert.ok(existsSync(join(DIR, 'F255.md')), 'F255 is kept until zero');
  assert.match(readFileSync(join(DIR, 'F255.md'), 'utf8'), /^superseded-by: \[engineering\/F278\]$/m, 'F255 names F278 as its successor');
  const t = readFileSync(join(DIR, 'T1923.test.mjs'), 'utf8');
  assert.doesNotMatch(t, /deepEqual\(\[\.\.\.listed\]\.sort\(\), files/, 'T1923 no longer demands equality with the Hosting test files');
  assert.match(t, /absent file/i, 'T1923 still refuses an entry for an absent file');
}
