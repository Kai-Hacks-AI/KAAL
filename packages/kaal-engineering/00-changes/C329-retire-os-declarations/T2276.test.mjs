// Case engineering/T2276 tests: engineering/F278
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
export const id = 'engineering/T2276';
export const tests = ['engineering/F278'];
export const title = 'the platform-need record, F255 with T1923 and the F255 discovery script are retired';
export async function run() {
  for (const p of ['engineering/placement/os-need.json', 'engineering/placement/02-requirements/F255-os-need-is-declared/T1923.test.mjs', 'engineering/placement/02-requirements/F255-os-need-is-declared/F255.md', 'engineering/placement/os-need/discover.mjs']) assert.ok(!existsSync(join(repo, p)), `${p} still exists`);
}
