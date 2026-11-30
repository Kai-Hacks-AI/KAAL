// Case change/T7052 tests: change/G28
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeRegressionIntake } from '../../lib/regression-intake.mjs';
export const id = 'change/T7052';
export const tests = ['change/G28'];
export const closes = ['change/G28'];
export const title = 'intake: an invalid fact is UNKNOWN naming the cause, findings are sorted, and the judge is pure';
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
  const bad = [
    { phase: undefined }, { phase: 'LAUNCH' }, { found: null }, { found: { id: '', change: 'c' } },
    { revisions: { starting: '', head: 'b' } }, { starting: { schema: 'x', revision: 'aaa111', results: {} } },
    { starting: runOf('aaa111', 'MAYBE') }, { head: undefined }, { acceptance: 'kai' }, { verified: 'kai' }, { verified: { by: 'kai', role: 'owner' } }, { verified: { by: 'kai', role: 'owner', approved: true } }, { verified: { by: 'kai', role: 'owner', approved: true, accepts: { id: CASE } } }, { verified: { by: 'kai', role: 'owner', approved: true, accepts: { id: '', revision: 'ccc333' } } }, { acceptance: { by: 'kai', role: 'owner', reason: 'r', exit: 'e' } }, { verified: { by: '', role: 'owner', approved: true, accepts: ACCEPTS } },
  ];
  for (const o of bad) {
    const r = judgeRegressionIntake({ ...valid(), ...o });
    assert.equal(r.verdict, 'UNKNOWN', JSON.stringify(o));
    assert.ok(r.message.length > 0, 'no cause');
  }
  assert.equal(judgeRegressionIntake().verdict, 'UNKNOWN');
  const input = { ...valid(), phase: 'DO', acceptance: { by: 'a', role: 'agent', reason: '', exit: '', revision: 'ccc333' }, verified: { by: 'a', role: 'agent', approved: true, accepts: ACCEPTS } };
  const copy = JSON.stringify(input);
  const r = judgeRegressionIntake(input);
  assert.equal(JSON.stringify(input), copy, 'input changed');
  assert.deepEqual(judgeRegressionIntake(JSON.parse(copy)), r);
  const keys = kinds(r);
  assert.deepEqual(keys, [...keys].sort(), 'findings are not sorted');
  assert.ok(!/\bgit\b|process\.|fetch\(|readFile/.test(String(judgeRegressionIntake)), 'not pure');
}
test(id, () => run());
