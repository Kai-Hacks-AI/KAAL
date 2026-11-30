// Case engineering/T1956 tests: engineering/F259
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
export const id = 'engineering/T1956';
export const tests = ['engineering/F259'];
export const title = 'previous is the base baseline, a PLAN adds only the entries it adds by id and reference, when the phase passes, a SYNC takes both sides, and an unknown kind is UNKNOWN';
export async function run() {
  const { previousBaseline } = await load('previous.mjs');
  const base = ['x', 'y'], source = ['y', 'z'];
  const kinds = { planned: ['p'], accepted: ['a'], known: ['k'], regression: ['r'] };
  assert.deepEqual([...previousBaseline({ kind: 'ordinary', base }).previous].sort(), ['x', 'y'], 'ordinary: the base\'s baseline');
  const entries = (...e) => e.map(([id, reference]) => ({ id, reference }));
  const baseE = entries(['x', 'r'], ['y', 'r']);
  // head: a new entry n1, and y whose reference changed: both are added; x is unchanged
  const headE = entries(['x', 'r'], ['y', 'r2'], ['n1', 'r']);
  const ids = (r) => [...r.previous].sort();
  assert.deepEqual(ids(previousBaseline({ kind: 'plan', base, baseEntries: baseE, headEntries: headE, phasePasses: true })), ['n1', 'x', 'y'], 'PLAN: the base\'s plus the added entries compared by id and reference, when the phase passes');
  assert.deepEqual(ids(previousBaseline({ kind: 'plan', base, baseEntries: baseE, headEntries: baseE, phasePasses: true })), ['x', 'y'], 'PLAN adding nothing adds nothing');
  assert.deepEqual(ids(previousBaseline({ kind: 'plan', base, baseEntries: baseE, headEntries: headE, phasePasses: false })), ['x', 'y'], 'a phase Change does not pass adds nothing');
  assert.deepEqual([...previousBaseline({ kind: 'sync', base, source }).previous].sort(), ['x', 'y', 'z'], 'SYNC: both sides');
  assert.deepEqual([...previousBaseline({ kind: 'promotion', base, sourceKinds: kinds }).previous].sort(), ['a', 'k', 'r', 'x', 'y'], 'promotion: main plus the accepted, known and regression ids of the collector, never planned');
  assert.deepEqual([...previousBaseline({ kind: 'plan', base, planned: ['n1'], phasePasses: false }).previous].sort(), ['x', 'y'], 'PLAN whose phase Change does not pass adds nothing');
  for (const bad of [{ kind: 'other', base }, { kind: 'ordinary' }, { kind: 'sync', base }, { kind: 'plan', base }, { kind: 'plan', base, baseEntries: [], phasePasses: true }, { kind: 'promotion', base }]) {
    assert.equal(previousBaseline(bad).unknown !== undefined, true, `unestablished input is unknown: ${JSON.stringify(bad)}`);
  }
}
