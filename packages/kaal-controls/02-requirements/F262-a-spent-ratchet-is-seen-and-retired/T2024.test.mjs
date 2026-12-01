// Case controls/T2024 tests: controls/F262
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const scripts = join(pkg, 'skills/kaal-controls/scripts');
export const id = 'controls/T2024';
export const tests = ['controls/F262'];
export const title = 'judgeSpent over the list of ratchets answers PASS with an empty spent list for retired and running ratchets and for none, FAIL with spent-not-retired and the sorted names of the spent ones, UNKNOWN for an unreadable one when none is spent, and UNKNOWN for a malformed list, whatever the order';
export async function run() {
  const file = join(scripts, 'spent-ratchet.mjs');
  assert.ok(existsSync(file), 'scripts/spent-ratchet.mjs is absent');
  const m = await import(pathToFileURL(file).href);
  assert.deepEqual(Object.keys(m), ['judgeSpent'], 'the script exports more or less than judgeSpent');
  const { judgeSpent } = m;
  const r = (name, baseline) => ({ name, baseline });
  const green = judgeSpent({ ratchets: [r('a', null), r('b', ['x', 'y'])] });
  assert.deepEqual(green, { verdict: 'PASS', spent: [], unreadable: [] }, 'retired and running ratchets are not green');
  assert.deepEqual(judgeSpent({ ratchets: [] }), { verdict: 'PASS', spent: [], unreadable: [] }, 'no ratchets is not green');
  const red = judgeSpent({ ratchets: [r('z', []), r('a', ['x']), r('m', [])] });
  assert.equal(red.verdict, 'FAIL'); assert.equal(red.reason, 'spent-not-retired'); assert.equal(red.then, 'preventive');
  assert.deepEqual(red.spent, ['m', 'z'], 'the spent ratchets are not listed, sorted');
  assert.deepEqual(red.unreadable, []);
  const bad = [r('u', 'x'), r('v', ['a', 'a']), r('w', [1]), r('x', ['']), r('y', undefined), r('t', {})];
  const unk = judgeSpent({ ratchets: [r('a', ['q']), ...bad] });
  assert.equal(unk.verdict, 'UNKNOWN'); assert.equal(unk.reason, 'could-not-judge');
  assert.deepEqual(unk.unreadable, ['t', 'u', 'v', 'w', 'x', 'y'], 'the unreadable ratchets are not listed, sorted');
  assert.deepEqual(unk.spent, []);
  const both = judgeSpent({ ratchets: [r('s', []), r('u', 'x')] });
  assert.equal(both.verdict, 'FAIL', 'a spent ratchet beside an unreadable one is not FAIL');
  assert.deepEqual(both.spent, ['s']); assert.deepEqual(both.unreadable, ['u']);
  for (const malformed of [undefined, {}, { ratchets: 'a' }, { ratchets: [null] }, { ratchets: [{ baseline: [] }] }, { ratchets: [{ name: '', baseline: [] }] }, { ratchets: [{ name: 1, baseline: [] }] }, { ratchets: [r('a', []), r('a', [])] }]) {
    const x = judgeSpent(malformed);
    assert.equal(x.verdict, 'UNKNOWN', `${JSON.stringify(malformed)} is not UNKNOWN`);
    assert.equal(x.reason, 'could-not-judge');
  }
  const forward = judgeSpent({ ratchets: [r('b', []), r('a', []), r('c', ['k'])] });
  assert.deepEqual(judgeSpent({ ratchets: [r('c', ['k']), r('a', []), r('b', [])] }), forward, 'the order of the ratchets changes the answer');
  const frozen = Object.freeze({ ratchets: Object.freeze([Object.freeze(r('a', Object.freeze([])))]) });
  assert.equal(judgeSpent(frozen).verdict, 'FAIL', 'a frozen input is refused');
}
