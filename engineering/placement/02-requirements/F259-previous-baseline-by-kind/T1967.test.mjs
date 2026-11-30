// Case engineering/T1967 tests: engineering/F259
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const lane = join(repo, 'engineering/placement/lane');
const load = async (f) => {
  assert.ok(existsSync(join(lane, f)), `engineering/placement/lane/${f} does not exist`);
  return import(pathToFileURL(join(lane, f)).href);
};
export const id = 'engineering/T1967';
export const tests = ['engineering/F259'];
export const title = 'a SYNC or promotion carries entries from its eligible source unchanged; a new pair, a reassigned reference or a planned entry is growth and blocks';
export async function run() {
  const { previousBaseline } = await load('previous.mjs');
  const e = (...x) => x.map(([id, reference]) => ({ id, reference }));
  const base = ['x'], baseE = e(['x', 'r']);
  const blocked = (o) => o.blocked;
  const ids = (o) => [...o.previous].sort();
  // SYNC: the source side holds y with reference s
  const src = e(['y', 's']);
  const sync = (head) => previousBaseline({ kind: 'sync', base, source: ['y'], baseEntries: baseE, sourceEntries: src, headEntries: head, phasePasses: false });
  assert.equal(blocked(sync(e(['x', 'r'], ['y', 's']))), undefined, 'SYNC: y carried unchanged from the source is not growth');
  assert.deepEqual(ids(sync(e(['x', 'r'], ['y', 's']))), ['x', 'y'], 'SYNC: previous is the union of both sides');
  assert.equal(blocked(sync(e(['x', 'r'], ['y', 's'], ['z', 's']))), 'red-grew-outside-plan', 'SYNC: z is on neither side, so it is growth');
  assert.equal(blocked(sync(e(['x', 'r'], ['y', 's-other']))), 'red-grew-outside-plan', 'SYNC: y with another reference than the source is not carried');
  assert.equal(blocked(sync(e(['x', 'r-other'], ['y', 's']))), 'red-grew-outside-plan', 'SYNC: x reassigned on the head is growth');
  // promotion: the collector's kinds; planned is never eligible
  const kinds = { planned: e(['p', 'u']), accepted: e(['a', 'v']), known: e(['k', 'w']), regression: e(['g', 't']) };
  const promo = (head) => previousBaseline({ kind: 'promotion', base, sourceKinds: { planned: ['p'], accepted: ['a'], known: ['k'], regression: ['g'] }, sourceEntryKinds: kinds, baseEntries: baseE, headEntries: head, phasePasses: false });
  const carried = e(['x', 'r'], ['a', 'v'], ['k', 'w'], ['g', 't']);
  assert.equal(blocked(promo(carried)), undefined, 'promotion: accepted, known and regression carried unchanged are not growth');
  assert.deepEqual(ids(promo(carried)), ['a', 'g', 'k', 'x'], 'promotion: main plus accepted, known and regression ids');
  assert.equal(blocked(promo(e(['x', 'r'], ['a', 'v'], ['n', 'v']))), 'red-grew-outside-plan', 'promotion: a new pair is growth');
  assert.equal(blocked(promo(e(['x', 'r'], ['a', 'v-other']))), 'red-grew-outside-plan', 'promotion: a reassigned reference is growth');
  assert.equal(blocked(promo(e(['x', 'r'], ['p', 'u']))), 'red-grew-outside-plan', 'promotion: a planned entry is never eligible');
}
