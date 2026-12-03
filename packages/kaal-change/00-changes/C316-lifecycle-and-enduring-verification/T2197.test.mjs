// Case change/T2197 tests: change/G30
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeRegistration } from '../../lib/registration.mjs';
export const id = 'change/T2197';
export const tests = ['change/G30'];
export const closes = ['change/G30'];
export const title = 'a registration is passive: one that lists a Case or runs Cases directly is registration-not-passive';
const reg = (checks) => ({ checks });
export function run() {
  assert.equal(judgeRegistration({ registration: reg([{ name: 'change', runs: 'change-check', cases: [] }]) }).verdict, 'PASS');
  for (const checks of [[{ name: 'direct', runs: 'cases', cases: [] }], [{ name: 'change', runs: 'change-check', cases: ['T1'] }]]) {
    const r = judgeRegistration({ registration: reg(checks) });
    assert.equal(r.verdict, 'FAIL');
    assert.deepEqual(r.findings.map((f) => f.kind), ['registration-not-passive']);
  }
  assert.equal(judgeRegistration({ registration: null }).verdict, 'UNKNOWN');
}
test(id, () => run());
