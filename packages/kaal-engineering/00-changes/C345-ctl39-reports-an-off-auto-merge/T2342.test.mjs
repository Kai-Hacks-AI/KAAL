// Case engineering/T2342 tests: engineering/F282
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
export const id = 'engineering/T2342';
export const tests = ['engineering/F282'];
export const title = 'the CTL39 judge no longer skips an off auto-merge, and names a draft, closed and merged pull request as not applicable';
export async function run() {
  const src = readFileSync(join(repo, 'engineering/release-management/05-src/lineage/judge-auto-merge.mjs'), 'utf8');
  assert.doesNotMatch(src, /nothing to judge until it is enabled/, 'an off auto-merge is still skipped');
  for (const w of ['draft', 'closed', 'merged']) assert.match(src, new RegExp(w, 'i'), `${w} is not named as not applicable`);
}
