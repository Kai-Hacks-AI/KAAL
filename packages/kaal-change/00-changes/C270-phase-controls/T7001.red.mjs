// Case change/T7001 tests: change/G22
import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyCommit } from '../../lib/phase-commits.mjs';
import { limitPlan } from '../../lib/limit-plan.mjs';
import { adding, commit, file, implementing, record } from './fixtures.mjs';
export const id = 'change/T7001';
export const tests = ['change/G22'];
export const closes = ['change/G22'];
export const title = 'the class of a commit: a merge that only brings the base in is not judged, a record commit is a class of its own, an unreadable role, origin or side is UNKNOWN';
export function run() {
  assert.deepEqual(classifyCommit(commit({ parents: ['a', 'b'], changed: [file('x', 'M', 'implementation', 'inherited')] })).classes, ['integration']);
  assert.deepEqual(classifyCommit(record()).classes, ['record']);
  assert.deepEqual(classifyCommit(adding(['T8'])).classes, ['case-adding']);
  assert.deepEqual(classifyCommit(implementing({ T1: 'RED' }, { T1: 'GREEN' })).classes, ['implementation']);
  assert.deepEqual(classifyCommit(adding(['T8'], { also: [file('pkg/lib/x.mjs', 'M', 'implementation')] })).classes, ['case-adding', 'implementation']);
  assert.equal(limitPlan({ commits: [commit({ parents: ['a', 'b'], changed: [file('x', 'A', 'case', 'inherited')] })] }).applies, false, 'a merge that only brings the base in was judged');
  for (const bad of [commit({ changed: [file('x', 'M', undefined)] }), commit({ changed: [file('x', 'M', 'other')] }), { id: 'c1', parents: ['p0'], changed: [], before: {} }, commit({ changed: 'x' }), commit({ changed: [{ path: 'x', status: 'M', role: 'record' }] })]) {
    const c = classifyCommit(bad);
    assert.ok(c.unknown, 'an unreadable commit was classified: ' + JSON.stringify(bad));
    assert.equal(limitPlan({ commits: [bad] }).verdict, 'UNKNOWN');
  }
}
test(id, () => run());
