// Case engineering/T1979 tests: engineering/F259
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'engineering/T1979';
export const tests = ['engineering/F259'];
export const title = 'missing or malformed source evidence of a SYNC or a promotion is UNKNOWN, never an empty eligible set';
export async function run() {
  const { previousBaseline } = await import(pathToFileURL(join(repo, 'engineering/placement/lane/previous.mjs')).href);
  const base = ['x'];
  const good = [{ id: 'x', reference: 'r' }];
  const sync = (extra) => previousBaseline({ kind: 'sync', base, source: ['y'], baseEntries: good, headEntries: good, phasePasses: false, ...extra });
  assert.deepEqual(sync({}), { unknown: 'source-entries-unreadable' }, 'a SYNC with no source entries is UNKNOWN');
  assert.deepEqual(sync({ sourceEntries: [{ id: 'y' }] }), { unknown: 'source-entries-unreadable' }, 'a SYNC source entry without a reference is UNKNOWN');
  const sourceKinds = { planned: ['p'], accepted: ['a'], known: ['k'], regression: ['g'] };
  const promo = (sourceEntryKinds) => previousBaseline({ kind: 'promotion', base, sourceKinds, sourceEntryKinds, baseEntries: good, headEntries: good, phasePasses: false });
  assert.deepEqual(promo(undefined), { unknown: 'source-entries-unreadable' }, 'a promotion with no source entries is UNKNOWN');
  assert.deepEqual(promo({ accepted: [], known: [] }), { unknown: 'source-entries-unreadable' }, 'a promotion missing the regression entries is UNKNOWN');
  assert.deepEqual(promo({ accepted: [{ id: 'a' }], known: [], regression: [] }), { unknown: 'source-entries-unreadable' }, 'a promotion entry without a reference is UNKNOWN');
}
