// Case change/T2204 tests: change/G31
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeContinuity } from '../../lib/continuity.mjs';
export const id = 'change/T2204';
export const tests = ['change/G31'];
export const closes = ['change/G31'];
export const title = 'a touched element is verified when a Case that claims it passed in a counted evaluation outside any Change folder and no Case that claims it has another result';
const ev = (results, inChangeFolder = false) => ({ check: 'engineering', inChangeFolder, results });
const kase = (id, claims) => ({ id, claims });
export function run() {
  const r = judgeContinuity({ changes: [{ phase: 'PLAN', touched: ['change/F1'] }, { phase: 'ACT', touched: [] }], cases: [kase('T1', ['change/F1'])], evaluations: [ev([{ case: 'T1', result: 'passed' }])] });
  assert.equal(r.verdict, 'PASS');
  assert.deepEqual(r.findings, []);
  const none = judgeContinuity({ changes: [{ phase: 'PLAN', touched: ['change/F1'] }, { phase: 'ACT', touched: [] }], cases: [], evaluations: [ev([])] });
  assert.equal(none.verdict, 'FAIL');
  assert.deepEqual(none.findings.map((f) => f.kind), ['element-not-verified']);
}
test(id, () => run());
