// Case engineering/T2278 tests: engineering/F278
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
const PLAN = join(repo, 'engineering/lanes/execution-plan.json');
export const id = 'engineering/T2278';
export const tests = ['engineering/F278'];
export const title = 'the execution plan names exactly linux, macos and windows with scope every-case and names no file';
export async function run() {
  assert.ok(existsSync(PLAN), 'engineering/lanes/execution-plan.json does not exist');
  const plan = JSON.parse(readFileSync(PLAN, 'utf8'));
  assert.equal(plan.schema, 'kaal-engineering/execution-plan@1');
  assert.deepEqual([...plan.platforms].sort(), ['linux', 'macos', 'windows']);
  assert.equal(plan.scope, 'every-case');
  assert.ok(!JSON.stringify(plan).includes('.test.'), 'the plan names no file');
}
