// Case change/T2288 tests: change/G31
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeContinuity } from '../../lib/continuity.mjs';
export const id = 'change/T2288';
export const tests = ['change/G31'];
export const closes = ['change/G31'];
export const title = 'an element the Change names and touched in a DO, absent from the ACT diff, still needs verification: the scope is read from the folder, never narrowed by a diff';
const ev = (results, inChangeFolder = false) => ({ check: 'engineering', inChangeFolder, results });
const kase = (id, claims) => ({ id, claims });
export function run() {
  // The Change's folder names F1 and F2 (F2 was touched in a DO only). The ACT pull request's diff touches neither.
  const folder = { names: ['change/F1', 'change/F2'] };
  const actDiff = [];
  const unverified = judgeContinuity({ folder, actDiff, cases: [kase('T1', ['change/F1']), kase('T2', ['change/F2'])], evaluations: [ev([{ case: 'T1', result: 'passed' }, { case: 'T2', result: 'failed' }])] });
  assert.equal(unverified.verdict, 'FAIL');
  assert.deepEqual(unverified.findings, [{ kind: 'element-not-verified', entry: 'change/F2' }]);
  const none = judgeContinuity({ folder, actDiff, cases: [kase('T1', ['change/F1'])], evaluations: [ev([{ case: 'T1', result: 'passed' }])] });
  assert.equal(none.verdict, 'FAIL');
  assert.deepEqual(none.findings, [{ kind: 'element-not-verified', entry: 'change/F2' }]);
  // A diff never narrows the scope: with F2 verified the same Change passes whatever diff is given.
  const ok = judgeContinuity({ folder, actDiff, cases: [kase('T1', ['change/F1']), kase('T2', ['change/F2'])], evaluations: [ev([{ case: 'T1', result: 'passed' }, { case: 'T2', result: 'passed' }])] });
  assert.equal(ok.verdict, 'PASS');
}
test(id, () => run());
