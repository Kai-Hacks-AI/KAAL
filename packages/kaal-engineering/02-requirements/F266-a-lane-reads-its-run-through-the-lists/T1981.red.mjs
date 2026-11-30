// Case engineering/T1981 tests: engineering/F266
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/packages/')[0];
const READ = join(repo, 'engineering/placement/lane/read-lane.mjs');
const JUDGE = join(repo, 'packages/kaal-controls/skills/kaal-controls/scripts/red-ratchet.mjs');
export const id = 'engineering/T1981';
export const tests = ['engineering/F266'];
export const title = 'unauthorised growth fails: a listed id the previous baseline lacks, and a blocked previous';
export async function run() {
  assert.ok(existsSync(READ), 'engineering/placement/lane/read-lane.mjs does not exist');
  assert.ok(existsSync(JUDGE), 'Controls\' judgeRedRatchet (scripts/red-ratchet.mjs) is not in this tree');
  const { readLane } = await import(pathToFileURL(READ).href);
  const { judgeRedRatchet } = await import(pathToFileURL(JUDGE).href);
  const list = (...ids) => ({ schema: 'kaal-controls/red-list@1', entries: ids.map((id) => ({ id, reference: 'ref' })) });
  const lists = { planned: list('p1'), accepted: list('a1'), known: null, regression: list('g1') };
  const report = { complete: true, observed: [{ id: 'x', state: 'GREEN' }, { id: 'p1', state: 'RED' }, { id: 'a1', state: 'RED' }, { id: 'g1', state: 'RED' }] };
  const ok = readLane({ report, lists, previous: { previous: ['p1', 'a1', 'g1'] }, judgeRedRatchet });
  assert.equal(ok.verdict, 'PASS', 'the same lists as the previous baseline pass');
  assert.equal(readLane({ report, lists, previous: { previous: ['a1', 'g1'] }, judgeRedRatchet }).verdict, 'FAIL', 'an id the previous baseline lacks is growth and fails');
  assert.equal(readLane({ report, lists, previous: { previous: ['p1', 'a1', 'g1'], blocked: 'red-grew-outside-plan', grew: ['p1'] }, judgeRedRatchet }).verdict, 'FAIL', 'a blocked previous fails');
}
