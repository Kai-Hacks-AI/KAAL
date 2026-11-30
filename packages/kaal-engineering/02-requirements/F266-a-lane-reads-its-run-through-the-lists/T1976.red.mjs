// Case engineering/T1976 tests: engineering/F266
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/packages/')[0];
const READ = join(repo, 'engineering/placement/lane/read-lane.mjs');
const JUDGE = join(repo, 'packages/kaal-controls/skills/kaal-controls/scripts/red-ratchet.mjs');
export const id = 'engineering/T1976';
export const tests = ['engineering/F266'];
export const title = 'a lane read through the four red lists, judged by Controls\' actual red ratchet: listed red passes, unlisted red fails, a listed green is stale, a listed Case not run is UNKNOWN, a bad list is UNKNOWN';
export async function run() {
  assert.ok(existsSync(READ), 'engineering/placement/lane/read-lane.mjs does not exist');
  assert.ok(existsSync(JUDGE), 'Controls\' judgeRedRatchet (scripts/red-ratchet.mjs) is not in this tree');
  const { readLane } = await import(pathToFileURL(READ).href);
  const { judgeRedRatchet } = await import(pathToFileURL(JUDGE).href);
  const list = (...ids) => ({ schema: 'kaal-controls/red-list@1', entries: ids.map((id) => ({ id, reference: 'ref' })) });
  const lists = { planned: list('p1'), accepted: list('a1'), known: null, regression: list('g1') };
  const previous = { previous: ['p1', 'a1', 'g1'] };
  const run1 = (observed, over = {}) => readLane({ report: { complete: true, observed }, lists, previous, judgeRedRatchet, ...over });
  const st = (id, state) => ({ id, state });
  assert.equal(run1([st('x', 'GREEN'), st('p1', 'RED'), st('a1', 'RED'), st('g1', 'RED')]).verdict, 'PASS', 'a red listed under any kind passes');
  assert.equal(run1([st('x', 'GREEN'), st('p1', 'RED'), st('a1', 'RED'), st('g1', 'RED'), st('n', 'RED')]).verdict, 'FAIL', 'an unlisted red fails');
  assert.equal(run1([st('x', 'GREEN'), st('p1', 'GREEN'), st('a1', 'RED'), st('g1', 'RED')]).verdict, 'FAIL', 'a listed Case observed GREEN is a stale allowance');
  assert.equal(run1([st('x', 'GREEN'), st('a1', 'RED'), st('g1', 'RED')]).verdict, 'UNKNOWN', 'a listed Case that did not run is UNKNOWN');
  assert.equal(readLane({ report: { complete: false, observed: [] }, lists, previous, judgeRedRatchet }).verdict, 'UNKNOWN', 'an incomplete run is UNKNOWN');
  assert.equal(run1([st('x', 'GREEN')], { lists: { ...lists, planned: { schema: 'other@1', entries: [] } } }).verdict, 'UNKNOWN', 'a list of another schema is UNKNOWN');
}
