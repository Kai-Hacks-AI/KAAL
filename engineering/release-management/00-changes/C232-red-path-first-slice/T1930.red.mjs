// Case release/T1930 tests: release/C232. The slice fails closed and holds no rule of the red path. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runSlice } from '../../05-src/red-path/run-slice.mjs';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T1930';
export const tests = ['release/C232'];
export const title = 'a missing composition or judge, a composition that throws and an UNKNOWN answer are exit 2, and run-slice holds no red-path rule and imports no other capability';
export async function run() {
  const ok = async () => ({ verdict: 'PASS' });
  const base = { compose: ok, report: { complete: true, observed: [] }, target: 'collector', judgeRedRatchet: () => ({}), judgeRedAdded: () => ({}) };
  assert.equal((await runSlice(base)).exit, 0, 'control: the composition passes');
  assert.equal((await runSlice({ ...base, compose: undefined })).exit, 2, 'no composition');
  assert.equal((await runSlice({ ...base, judgeRedRatchet: undefined })).exit, 2, 'no ratchet judge');
  assert.equal((await runSlice({ ...base, judgeRedAdded: undefined })).exit, 2, 'no added judge');
  assert.equal((await runSlice({ ...base, compose: async () => { throw new Error('unreadable'); } })).exit, 2, 'a composition that throws');
  assert.equal((await runSlice({ ...base, compose: async () => ({ verdict: 'UNKNOWN' }) })).exit, 2, 'UNKNOWN is never PASS');
  const text = readFileSync(join(repo, 'engineering/release-management/05-src/red-path/run-slice.mjs'), 'utf8');
  assert.doesNotMatch(text, /from ['"][^'"]*(kaal-controls|kaal-change|kaal-testing|kaal-hosting|kaal-guard)/, 'the slice imports another capability');
  assert.doesNotMatch(text, /planned-red-on-promotion|previousBaseline|guardPromotion|added-outside-plan/, 'the slice holds a rule that is Engineering\'s');
}
