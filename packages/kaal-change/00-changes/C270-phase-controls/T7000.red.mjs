// Case change/T7000 tests: change/G22
import test from 'node:test';
import assert from 'node:assert/strict';
import { limitPlan } from '../../lib/limit-plan.mjs';
import { adding, file, record } from './fixtures.mjs';
export const id = 'change/T7000';
export const tests = ['change/G22'];
export const closes = ['change/G22'];
export const title = 'limit Plan: a commit that adds Cases adds exactly one, and adds no implementation';
export function run() {
  const one = limitPlan({ commits: [adding(['T8'])] });
  assert.equal(one.verdict, 'PASS');
  assert.equal(one.applies, true);
  const two = limitPlan({ commits: [adding(['T8', 'T9'])] });
  assert.equal(two.verdict, 'FAIL');
  assert.deepEqual(two.findings, [{ kind: 'many', commit: 'c1', ids: ['T8', 'T9'] }]);
  const mixed = limitPlan({ commits: [adding(['T8'], { also: [file('pkg/lib/x.mjs', 'M', 'implementation')] })] });
  assert.equal(mixed.verdict, 'FAIL');
  assert.deepEqual(mixed.findings.map((f) => [f.kind, f.commit]), [['mixed', 'c1']]);
  const none = limitPlan({ commits: [record()] });
  assert.equal(none.verdict, 'PASS');
  assert.equal(none.applies, false, 'a commit that adds no Case was not said to be outside the control');
}
test(id, () => run());
