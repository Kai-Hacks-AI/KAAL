// Case change/T7050 tests: change/G28
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeRegressionIntake } from '../../lib/regression-intake.mjs';
export const id = 'change/T7050';
export const tests = ['change/G28'];
export const closes = ['change/G28'];
export const title = 'intake: no acceptance, a verified role that is not owner or cpo, no reason and no exit are each their own finding';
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
  assert.deepEqual(kinds(judgeRegressionIntake({ ...valid(), acceptance: null })), ['not-accepted']);
  for (const role of ['agent', 'thread', 'reviewer', '']) assert.deepEqual(kinds(judgeRegressionIntake({ ...valid(), verified: { by: 'kai', role, approved: true, accepts: ACCEPTS } })), ['accepter-not-principal'], role);
  assert.equal(judgeRegressionIntake({ ...valid(), verified: { by: 'kai', role: 'cpo', approved: true, accepts: ACCEPTS } }).verdict, 'PASS');
  assert.deepEqual(kinds(judgeRegressionIntake({ ...valid(), acceptance: { ...valid().acceptance, reason: '' } })), ['no-reason']);
  assert.deepEqual(kinds(judgeRegressionIntake({ ...valid(), acceptance: { ...valid().acceptance, exit: '' } })), ['no-exit']);
  const all = judgeRegressionIntake({ ...valid(), acceptance: { by: 'a', role: 'agent', reason: '', exit: '', revision: 'ccc333' }, verified: { by: 'kai', role: 'agent', approved: true, accepts: ACCEPTS } });
  assert.deepEqual(kinds(all), ['accepter-not-principal', 'approver-mismatch', 'no-exit', 'no-reason']);
}
test(id, () => run());
