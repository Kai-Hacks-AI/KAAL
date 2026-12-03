// Case change/T2205 tests: change/G31
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeContinuity } from '../../lib/continuity.mjs';
export const id = 'change/T2205';
export const tests = ['change/G31'];
export const closes = ['change/G31'];
export const title = 'mixed evidence names the failing Case: one passing Case never covers another relevant Case failure';
const ev = (results, inChangeFolder = false) => ({ check: 'engineering', inChangeFolder, results });
const kase = (id, claims) => ({ id, claims });
export function run() {
  const r = judgeContinuity({
    changes: [{ phase: 'PLAN', touched: ['change/F1'] }, { phase: 'ACT', touched: [] }],
    cases: [kase('T1', ['change/F1']), kase('T2', ['change/F1'])],
    evaluations: [ev([{ case: 'T1', result: 'passed' }, { case: 'T2', result: 'failed' }])],
  });
  assert.equal(r.verdict, 'FAIL');
  assert.deepEqual(r.findings, [{ kind: 'mixed-evidence', entry: 'T2' }]);
  const other = judgeContinuity({ changes: [{ phase: 'PLAN', touched: ['change/F1'] }, { phase: 'ACT', touched: [] }], cases: [kase('T1', ['change/F1']), kase('T2', ['change/F1'])], evaluations: [ev([{ case: 'T1', result: 'passed' }]), ev([{ case: 'T2', result: 'failed' }])] });
  assert.deepEqual(other.findings, [{ kind: 'mixed-evidence', entry: 'T2' }], 'a failure in another evaluation counts too');
}
test(id, () => run());
