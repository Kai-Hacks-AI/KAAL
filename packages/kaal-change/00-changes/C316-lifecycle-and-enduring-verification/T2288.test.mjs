// Case change/T2288 tests: change/G31
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeContinuity } from '../../lib/continuity.mjs';
export const id = 'change/T2288';
export const tests = ['change/G31'];
export const closes = ['change/G31'];
export const title = 'an element touched in a DO and absent from the ACT diff still needs verification: the scope is the whole Change, not the ACT pull request';
const ev = (results, inChangeFolder = false) => ({ check: 'engineering', inChangeFolder, results });
const kase = (id, claims) => ({ id, claims });
export function run() {
  const changes = [
    { phase: 'PLAN', touched: ['change/F1'] },
    { phase: 'DO', touched: ['change/F1', 'change/F2'] },
    { phase: 'ACT', touched: [] },
  ];
  // F2 was touched in the DO only; the ACT diff touches nothing. F2 has a Case, but it fails; F1 is verified.
  const cases = [kase('T1', ['change/F1']), kase('T2', ['change/F2'])];
  const unverified = judgeContinuity({ changes, cases, evaluations: [ev([{ case: 'T1', result: 'passed' }, { case: 'T2', result: 'failed' }])] });
  assert.equal(unverified.verdict, 'FAIL');
  assert.deepEqual(unverified.findings, [{ kind: 'element-not-verified', entry: 'change/F2' }]);
  // F2 has no Case at all: touched in the DO, absent from the ACT diff, nothing verifies it.
  const none = judgeContinuity({ changes, cases: [kase('T1', ['change/F1'])], evaluations: [ev([{ case: 'T1', result: 'passed' }])] });
  assert.equal(none.verdict, 'FAIL');
  assert.deepEqual(none.findings, [{ kind: 'element-not-verified', entry: 'change/F2' }]);
  // Judged on the ACT diff alone the Change would pass; the whole-Change scope is what finds it.
  const actOnly = judgeContinuity({ changes: [{ phase: 'PLAN', touched: [] }, { phase: 'ACT', touched: [] }], cases: [kase('T1', ['change/F1'])], evaluations: [ev([{ case: 'T1', result: 'passed' }])] });
  assert.equal(actOnly.verdict, 'PASS');
}
test(id, () => run());
