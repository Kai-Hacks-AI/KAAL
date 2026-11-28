// Case change/T7010 tests: change/G22
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { placeRefactor } from '../../lib/place-refactor.mjs';
export const id = 'change/T7010';
export const tests = ['change/G22'];
export const closes = ['change/G22'];
export const title = 'place Refactor: a refactoring belongs to the collector, is out of place at Hotfixing and Wiring, and is not judged at Promoting';
const refactoring = [{ id: 'change/C5', refactors: ['change/T20'] }, { id: 'change/C6', refactors: [] }];
export function run() {
  const home = placeRefactor({ station: 'Collecting', changes: refactoring });
  assert.equal(home.verdict, 'PASS');
  assert.equal(home.applies, true);
  assert.deepEqual(home.findings, []);
  for (const station of ['Hotfixing', 'Wiring']) {
    const out = placeRefactor({ station, changes: refactoring });
    assert.equal(out.verdict, 'FAIL', station + ' accepted a refactoring');
    assert.deepEqual(out.findings, [{ kind: 'out-of-place', station, change: 'change/C5', cases: ['change/T20'] }]);
    const plain = placeRefactor({ station, changes: [{ id: 'change/C6' }, { id: 'change/C7', refactors: [] }] });
    assert.equal(plain.verdict, 'PASS');
    assert.equal(plain.applies, false, 'a Change that is not a refactoring was judged at ' + station);
  }
  assert.equal(placeRefactor({ station: 'Promoting', changes: refactoring }).applies, false, 'Promoting judged what the collector already did');
  for (const bad of [{ station: 'Elsewhere', changes: refactoring }, { changes: refactoring }, { station: 'Hotfixing', changes: [{ id: 'change/C5', refactors: 'yes' }] }, { station: 'Hotfixing', changes: 'x' }, { station: 'Wiring' }]) {
    assert.equal(placeRefactor(bad).verdict, 'UNKNOWN', JSON.stringify(bad) + ' was judged');
  }
  assert.deepEqual(placeRefactor({ station: 'Wiring', changes: [...refactoring].reverse() }), placeRefactor({ station: 'Wiring', changes: refactoring }), 'the answer depends on the order');
  const text = readFileSync(new URL('../../lib/place-refactor.mjs', import.meta.url), 'utf8').replace(/\/\/.*$/gm, '');
  assert.doesNotMatch(text, /node:(fs|child_process|net|http|https|os)|process\.|fetch\(|\bgit\b/, 'the judge reaches outside its facts');
  assert.doesNotMatch(text, /github|pull request|workflow|\.github/i, 'the judge names a host');
}
test(id, () => run());
