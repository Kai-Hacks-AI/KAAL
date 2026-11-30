// Case engineering/T1965 tests: engineering/F259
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
export const id = 'engineering/T1965';
export const tests = ['engineering/F259'];
export const title = 'outside a PLAN, an entry whose reference changed with its id unchanged is newly accepted and blocks, even when every id is on the base list and the source carries nothing new';
export async function run() {
  const { previousBaseline } = await load('previous.mjs');
  const e = (...x) => x.map(([id, reference]) => ({ id, reference }));
  const base = ['x', 'y'];
  const baseE = e(['x', 'r'], ['y', 'r']);
  const changedRef = e(['x', 'r'], ['y', 'r-other']); // same ids, y's reference changed
  for (const kind of ['ordinary', 'sync', 'do', 'act']) {
    const out = previousBaseline({ kind, base, source: base, sourceEntries: baseE, baseEntries: baseE, headEntries: changedRef, phasePasses: false });
    assert.equal(out.blocked, 'red-grew-outside-plan', `${kind}: a changed reference with the same id blocks`);
    assert.deepEqual([...out.previous].sort(), ['x', 'y'], `${kind}: previous stays the base's baseline`);
  }
  const added = previousBaseline({ kind: 'ordinary', base, baseEntries: baseE, headEntries: e(['x', 'r'], ['y', 'r'], ['n', 'r']), phasePasses: false });
  assert.equal(added.blocked, 'red-grew-outside-plan', 'a new entry outside a PLAN blocks');
  const same = previousBaseline({ kind: 'ordinary', base, baseEntries: baseE, headEntries: baseE, phasePasses: false });
  assert.equal(same.blocked, undefined, 'no growth: nothing blocks');
  const shrunk = previousBaseline({ kind: 'ordinary', base, baseEntries: baseE, headEntries: e(['x', 'r']), phasePasses: false });
  assert.equal(shrunk.blocked, undefined, 'a list that shrinks does not block');
  const plan = previousBaseline({ kind: 'plan', base, baseEntries: baseE, headEntries: changedRef, phasePasses: true });
  assert.equal(plan.blocked, undefined, 'a PLAN whose phase Change passes may change a reference');
}
