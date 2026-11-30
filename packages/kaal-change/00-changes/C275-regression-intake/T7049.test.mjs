// Case change/T7049 tests: change/G28
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeRegressionIntake } from '../../lib/regression-intake.mjs';
export const id = 'change/T7049';
export const tests = ['change/G28'];
export const closes = ['change/G28'];
export const title = 'intake: no destination is no-destination, an element that does not exist is unknown-element, a kind not control or defect is UNKNOWN';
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
  assert.deepEqual(kinds(judgeRegressionIntake({ ...valid(), destination: null })), ['no-destination']);
  assert.deepEqual(kinds(judgeRegressionIntake({ ...valid(), destination: { element: 'controls/CTL9', kind: 'control', exists: false } })), ['unknown-element']);
  for (const kind of ['change', 'planned', '', undefined]) {
    const r = judgeRegressionIntake({ ...valid(), destination: { element: 'x/E1', kind, exists: true } });
    assert.equal(r.verdict, 'UNKNOWN', String(kind));
  }
}
test(id, () => run());
