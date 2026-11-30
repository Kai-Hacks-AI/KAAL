// Case change/T7053 tests: change/G28
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeRegressionIntake } from '../../lib/regression-intake.mjs';
export const id = 'change/T7053';
export const tests = ['change/G28'];
export const closes = ['change/G28'];
export const title = 'intake: an approval is bound to this Case and this revision, and an earlier or unrelated approval does not authorize a new regression';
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
  assert.equal(judgeRegressionIntake(valid()).verdict, 'PASS', 'bound to this Case and this revision');
  const verifiedFor = (accepts) => ({ ...valid().verified, accepts });
  // an approval given to another regression
  const other = judgeRegressionIntake({ ...valid(), verified: verifiedFor({ id: 'test/cases.test.mjs > Cases > change/T9', revision: 'ccc333' }) });
  assert.equal(other.verdict, 'FAIL');
  assert.deepEqual(kinds(other), ['approval-for-other-case']);
  // an earlier approval of the same acceptance, before it was written or changed
  const earlier = judgeRegressionIntake({ ...valid(), verified: verifiedFor({ id: CASE, revision: 'bbb222' }) });
  assert.equal(earlier.verdict, 'FAIL');
  assert.deepEqual(kinds(earlier), ['approval-for-other-revision']);
  // an unrelated approval is both: a principal approved something else
  const both = judgeRegressionIntake({ ...valid(), verified: verifiedFor({ id: 'test/cases.test.mjs > Cases > change/T9', revision: 'bbb222' }) });
  assert.deepEqual(kinds(both), ['approval-for-other-case', 'approval-for-other-revision']);
  // the binding is about authority, not about the claim: a claim that names the right revision cannot repair a verified approval of another
  assert.deepEqual(kinds(judgeRegressionIntake({ ...valid(), acceptance: { ...valid().acceptance, revision: 'ddd444' } })), ['approval-for-other-revision']);
  // an approval that is absent or not given is acceptance-not-verified alone, never a binding finding
  assert.deepEqual(kinds(judgeRegressionIntake({ ...valid(), verified: null })), ['acceptance-not-verified']);
  assert.deepEqual(kinds(judgeRegressionIntake({ ...valid(), verified: { ...valid().verified, approved: false, accepts: { id: 'x', revision: 'y' } } })), ['acceptance-not-verified']);
}
test(id, () => run());
