// Case change/T7002 tests: change/G22
import test from 'node:test';
import assert from 'node:assert/strict';
import { observePlanRed } from '../../lib/observe-plan-red.mjs';
import { adding, commit, file, verdicts } from './fixtures.mjs';
export const id = 'change/T7002';
export const tests = ['change/G22'];
export const closes = ['change/G22'];
export const title = 'observe Plan Red: the one new Case is RED at the commit';
const withVerdict = (v) => commit({ before: verdicts({ T1: 'GREEN' }), after: { ...verdicts({ T1: 'GREEN' }), T8: { verdict: v, digest: 'd:T8' } }, changed: [file('pkg/00-changes/C9/T8.red.mjs', 'A', 'case')] });
export function run() {
  assert.equal(observePlanRed({ commits: [adding(['T8'])] }).verdict, 'PASS');
  const green = observePlanRed({ commits: [withVerdict('GREEN')] });
  assert.equal(green.verdict, 'FAIL');
  assert.deepEqual(green.findings, [{ kind: 'not-red', commit: 'c1', case: 'T8', verdict: 'GREEN' }]);
  const unobserved = observePlanRed({ commits: [withVerdict('UNKNOWN')] });
  assert.equal(unobserved.verdict, 'UNKNOWN', 'a Case that was not observed passed');
  assert.equal(observePlanRed({ commits: [commit({ changed: [file('pkg/x.md', 'M', 'record')] })] }).applies, false);
}
test(id, () => run());
