// Case change/T7047 tests: change/G28
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeRegressionIntake } from '../../lib/regression-intake.mjs';
export const id = 'change/T7047';
export const tests = ['change/G28'];
export const closes = ['change/G28'];
export const title = 'intake: a Case GREEN at the starting revision and RED at the head, with an existing element and a full acceptance that is verified, in a PLAN, passes; a claim alone is not effective';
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
  for (const phase of ['PLAN', 'PLAN-amendment']) {
    const r = judgeRegressionIntake({ ...valid(), phase });
    assert.equal(r.verdict, 'PASS', phase);
    assert.deepEqual(r.findings, []);
    assert.equal(r.applies, true);
  }
  // a claimed record is not an authorisation: the claim alone, or a claim of a role the verified fact does not have, is not effective
  const claimOnly = judgeRegressionIntake({ ...valid(), verified: null });
  assert.equal(claimOnly.verdict, 'FAIL');
  assert.deepEqual(kinds(claimOnly), ['acceptance-not-verified']);
  assert.deepEqual(kinds(judgeRegressionIntake({ ...valid(), verified: { by: 'kai', role: 'owner', approved: false, accepts: ACCEPTS } })), ['acceptance-not-verified']);
  assert.deepEqual(kinds(judgeRegressionIntake({ ...valid(), acceptance: { ...valid().acceptance, role: 'cpo' }, verified: { by: 'agent-7', role: 'owner', approved: true, accepts: ACCEPTS } })), ['approver-mismatch']);
  for (const kind of ['control', 'defect']) assert.equal(judgeRegressionIntake({ ...valid(), destination: { element: 'x/E1', kind, exists: true } }).verdict, 'PASS', kind);
}
test(id, () => run());
