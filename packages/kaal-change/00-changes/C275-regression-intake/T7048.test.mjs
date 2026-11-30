// Case change/T7048 tests: change/G28
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeRegressionIntake } from '../../lib/regression-intake.mjs';
export const id = 'change/T7048';
export const tests = ['change/G28'];
export const closes = ['change/G28'];
export const title = 'intake: a Case RED at the start, GREEN at the head or absent is not-a-regression, a record of another revision is run-mismatch';
const CASE = 'test/cases.test.mjs > Cases > change/T1';
const ACCEPTS = { id: CASE, revision: 'ccc333' };
const runOf = (revision, state) => ({ schema: 'kaal-testing/run@1', revision, results: { [CASE]: state } });
const valid = () => ({
  phase: 'PLAN',
  found: { id: CASE, change: 'change/C275' },
  revisions: { starting: 'aaa111', head: 'bbb222' },
  starting: runOf('aaa111', 'GREEN'),
  head: runOf('bbb222', 'RED'),
  destination: { element: 'controls/CTL1', kind: 'control', exists: true },
  acceptance: { by: 'kai', role: 'owner', reason: 'the clock is under review', exit: 'change/C300', revision: 'ccc333' },
  verified: { by: 'kai', role: 'owner', approved: true, accepts: ACCEPTS },
});
const kinds = (r) => r.findings.map((f) => f.kind);
export function run() {
  assert.deepEqual(kinds(judgeRegressionIntake({ ...valid(), starting: runOf('aaa111', 'RED') })), ['not-a-regression']);
  assert.deepEqual(kinds(judgeRegressionIntake({ ...valid(), head: runOf('bbb222', 'GREEN') })), ['not-a-regression']);
  assert.deepEqual(kinds(judgeRegressionIntake({ ...valid(), head: { schema: 'kaal-testing/run@1', revision: 'bbb222', results: {} } })), ['not-a-regression']);
  assert.deepEqual(kinds(judgeRegressionIntake({ ...valid(), starting: runOf('zzz999', 'GREEN') })), ['run-mismatch']);
  assert.deepEqual(kinds(judgeRegressionIntake({ ...valid(), head: runOf('zzz999', 'RED') })), ['run-mismatch']);
}
test(id, () => run());
