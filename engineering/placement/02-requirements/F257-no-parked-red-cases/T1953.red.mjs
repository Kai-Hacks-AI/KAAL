// Case engineering/T1953 tests: engineering/F257
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'engineering/T1953';
export const tests = ['engineering/F257'];
export const title = 'no parked red Case stays in engineering/change-isolation or engineering/github, and the four kept Cases run in the engineering lane';
const KEPT = ['change-isolation/attest-target', 'change-isolation/review-unreadable', 'github/bind-group', 'github/sha256-path'];
export async function run() {
  const parked = [];
  for (const dir of ['change-isolation', 'github']) {
    for (const f of readdirSync(join(repo, 'engineering', dir))) if (f.endsWith('.red.mjs')) parked.push(`${dir}/${f}`);
  }
  assert.deepEqual(parked, [], `parked red Cases that no lane runs: ${parked.length}`);
  const script = JSON.parse(readFileSync(join(repo, 'package.json'), 'utf8')).scripts['test:engineering'];
  const missing = KEPT.filter((k) => !script.includes(`engineering/${k}.test.mjs`));
  assert.deepEqual(missing, [], `kept Cases not named by test:engineering: ${missing.join(', ')}`);
}
