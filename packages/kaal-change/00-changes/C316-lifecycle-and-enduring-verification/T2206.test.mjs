// Case change/T2206 tests: change/G31
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeContinuity } from '../../lib/continuity.mjs';
export const id = 'change/T2206';
export const tests = ['change/G31'];
export const closes = ['change/G31'];
export const title = 'no counted evidence, or folder content that is missing or unreadable, is UNKNOWN, never a pass: an evaluation inside a Change folder or none at all does not count';
const ev = (results, inChangeFolder = false) => ({ check: 'engineering', inChangeFolder, results });
const kase = (id, claims) => ({ id, claims });
export function run() {
  for (const evaluations of [[], [ev([{ case: 'T1', result: 'passed' }], true)], undefined]) {
    const r = judgeContinuity({ folder: { names: ['change/F1'] }, cases: [kase('T1', ['change/F1'])], evaluations });
    assert.equal(r.verdict, 'UNKNOWN');
    assert.notEqual(r.verdict, 'PASS');
  }
}
export function runMissing() {
  const good = [ev([{ case: 'T1', result: 'passed' }])];
  for (const folder of [undefined, null, { names: 'change/F1' }, { names: [''] }]) {
    const r = judgeContinuity({ folder, cases: [kase('T1', ['change/F1'])], evaluations: good });
    assert.equal(r.verdict, 'UNKNOWN', 'folder content that is missing or unreadable is not judged');
  }
}
test(id, () => { run(); runMissing(); });
