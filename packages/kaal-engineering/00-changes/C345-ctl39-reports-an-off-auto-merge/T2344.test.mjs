// Case engineering/T2344 tests: engineering/F282
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
export const id = 'engineering/T2344';
export const tests = ['engineering/F282'];
export const title = 'the CTL39 record reports an off or later disabled auto-merge, keeps arming with the Actor and distinguishes merge readiness, and the judge arms nothing';
export async function run() {
  const rec = readFileSync(join(repo, 'engineering/release-management/04-controls/CTL39-verify-auto-merge-method/CTL39.md'), 'utf8');
  assert.match(rec, /disabled after/i, 'a later disabled auto-merge is reported');
  assert.match(rec, /arming stays with the Actor/i);
  assert.match(rec, /merge readiness/i);
  const src = readFileSync(join(repo, 'engineering/release-management/05-src/lineage/judge-auto-merge.mjs'), 'utf8');
  assert.doesNotMatch(src, /enable[_A-Za-z]*auto[_-]?merge|enablePullRequestAutoMerge/i, 'the judge arms nothing');
}
