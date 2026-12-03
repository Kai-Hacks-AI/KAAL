// Case engineering/T2343 tests: engineering/F282
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
export const id = 'engineering/T2343';
export const tests = ['engineering/F282'];
export const title = 'the Branching-plain workflow is evaluated on opened, synchronize, reopened, edited, auto_merge_enabled, auto_merge_disabled and ready_for_review';
export async function run() {
  const y = readFileSync(join(repo, '.github/workflows/branching-plain.yml'), 'utf8');
  const types = y.match(/pull_request:\s*\n\s*types:\s*\[([^\]]*)\]/)?.[1].split(',').map((s) => s.trim()).sort();
  assert.deepEqual(types, ['auto_merge_disabled', 'auto_merge_enabled', 'edited', 'opened', 'ready_for_review', 'reopened', 'synchronize']);
}
