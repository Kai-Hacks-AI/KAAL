// Case engineering/T1980 tests: engineering/F266
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/packages/')[0];
const READ = join(repo, 'engineering/placement/lane/read-lane.mjs');
const JUDGE = join(repo, 'packages/kaal-controls/skills/kaal-controls/scripts/red-ratchet.mjs');
export const id = 'engineering/T1980';
export const tests = ['engineering/F266'];
export const title = 'a missing or unknown previous baseline is UNKNOWN, never the baseline';
export async function run() {
  assert.ok(existsSync(READ), 'engineering/placement/lane/read-lane.mjs does not exist');
  assert.ok(existsSync(JUDGE), 'Controls\' judgeRedRatchet (scripts/red-ratchet.mjs) is not in this tree');
  const { readLane } = await import(pathToFileURL(READ).href);
  const { judgeRedRatchet } = await import(pathToFileURL(JUDGE).href);
  const list = (...ids) => ({ schema: 'kaal-controls/red-list@1', entries: ids.map((id) => ({ id, reference: 'ref' })) });
  const lists = { planned: list('p1'), accepted: list('a1'), known: null, regression: list('g1') };
  const report = { complete: true, observed: [{ id: 'x', state: 'GREEN' }, { id: 'p1', state: 'RED' }, { id: 'a1', state: 'RED' }, { id: 'g1', state: 'RED' }] };
  assert.equal(readLane({ report, lists, judgeRedRatchet }).verdict, 'UNKNOWN', 'a missing previous is UNKNOWN');
  assert.equal(readLane({ report, lists, previous: { unknown: 'base-unreadable' }, judgeRedRatchet }).verdict, 'UNKNOWN', 'an unknown previous is UNKNOWN');
  assert.equal(readLane({ report, lists, previous: {}, judgeRedRatchet }).verdict, 'UNKNOWN', 'a previous without ids is UNKNOWN');
}
