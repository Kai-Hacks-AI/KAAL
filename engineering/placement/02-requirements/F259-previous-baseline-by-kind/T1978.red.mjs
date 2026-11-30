// Case engineering/T1978 tests: engineering/F259
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'engineering/T1978';
export const tests = ['engineering/F259'];
export const title = 'missing or malformed base or head entries are UNKNOWN for every kind, never a bypass of growth detection';
export async function run() {
  const { previousBaseline } = await import(pathToFileURL(join(repo, 'engineering/placement/lane/previous.mjs')).href);
  const base = ['x'];
  const good = [{ id: 'x', reference: 'r' }];
  const noRef = [{ id: 'x' }];
  for (const kind of ['ordinary', 'do', 'act']) {
    for (const [what, input] of [
      ['no entries at all', { kind, base }],
      ['no head entries', { kind, base, baseEntries: good }],
      ['no base entries', { kind, base, headEntries: good }],
      ['an entry without a reference', { kind, base, baseEntries: good, headEntries: noRef }],
      ['entries that are not a list', { kind, base, baseEntries: good, headEntries: 'x' }],
    ]) {
      assert.deepEqual(previousBaseline({ ...input, phasePasses: false }), { unknown: 'entries-unreadable' }, `${kind}: ${what} is UNKNOWN`);
    }
  }
  assert.deepEqual(previousBaseline({ kind: 'plan', base, phasePasses: false }), { unknown: 'entries-unreadable' }, 'a PLAN whose phase did not pass still needs readable entries');
  assert.deepEqual(previousBaseline({ kind: 'plan', base, baseEntries: good, headEntries: noRef, phasePasses: true }), { unknown: 'entries-unreadable' }, 'a PLAN with an entry lacking its reference is UNKNOWN');
}
