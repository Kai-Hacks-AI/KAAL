// Case engineering/T2344 tests: engineering/F282
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
const TEMPLATE = join(repo, 'engineering/release-management/05-src/wiring/workflows/auto-merge-armed.yml');
export const id = 'engineering/T2344';
export const tests = ['engineering/F282'];
export const title = 'the auto-merge-armed workflow template triggers only on pull request open, reopen, synchronize and ready-for-review, has read-only permissions and no secret, ends in the Guard check, and is not installed';
export async function run() {
  assert.ok(existsSync(TEMPLATE), 'the auto-merge-armed.yml template does not exist');
  const y = readFileSync(TEMPLATE, 'utf8');
  assert.match(y, /pull_request_target:/);
  const types = y.match(/types:\s*\[([^\]]*)\]/)?.[1].split(',').map((s) => s.trim()).sort();
  assert.deepEqual(types, ['opened', 'ready_for_review', 'reopened', 'synchronize']);
  assert.match(y, /contents: read/);
  assert.match(y, /pull-requests: read/);
  assert.doesNotMatch(y, /(contents|pull-requests): write/);
  assert.doesNotMatch(y, /secrets\./);
  assert.match(y, /kaal-guard run --check Auto-Merge-Armed/);
  assert.ok(!existsSync(join(repo, '.github/workflows/auto-merge-armed.yml')), 'not installed: activation is a separate WIRE');
}
