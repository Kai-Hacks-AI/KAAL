// Case release/T1930 tests: release/C232. The slice fails closed and imports nothing of another capability. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sliceExit } from '../../05-src/red-path/slice.mjs';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T1930';
export const tests = ['release/C232'];
export const title = 'a missing or throwing judge and an UNKNOWN answer are exit 2, and the slice imports no package of another capability';
export async function run() {
  const base = { target: 'collector', planned: [], complete: true, observed: [{ id: 'r/T1', state: 'RED' }], baseline: ['r/T1'], previous: ['r/T1'], phase: 'DO', judgeRedRatchet: () => ({ verdict: 'PASS' }), judgeAddedInPlan: () => ({ verdict: 'PASS' }) };
  assert.equal((await sliceExit({ ...base, judgeRedRatchet: undefined })).exit, 2, 'no ratchet judge');
  assert.equal((await sliceExit({ ...base, judgeAddedInPlan: undefined })).exit, 2, 'no PLAN judge');
  assert.equal((await sliceExit({ ...base, judgeRedRatchet: () => { throw new Error('unreadable'); } })).exit, 2, 'a judge that throws');
  assert.equal((await sliceExit({ ...base, judgeRedRatchet: () => ({ verdict: 'UNKNOWN' }) })).exit, 2, 'UNKNOWN is never PASS');
  const text = readFileSync(join(repo, 'engineering/release-management/05-src/red-path/slice.mjs'), 'utf8');
  assert.doesNotMatch(text, /from ['"][^'"]*(kaal-controls|kaal-change|kaal-testing|kaal-hosting|kaal-guard)/, 'the slice imports another capability');
}
