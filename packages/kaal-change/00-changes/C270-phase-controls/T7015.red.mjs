// Case change/T7015 tests: change/G22
import test from 'node:test';
import assert from 'node:assert/strict';
import { showRefactorScope } from '../../lib/show-refactor-scope.mjs';
import { file } from './fixtures.mjs';
export const id = 'change/T7015';
export const tests = ['change/G22'];
export const closes = ['change/G22'];
export const title = 'show Refactor Scope: what a refactoring touches outside its declared scope is shown to the review, not forbidden';
const proposal = { promise: 'P1', improvement: 'T9', scope: ['pkg/lib/', 'pkg/00-changes/C5/'] };
const step = (paths) => ({ id: 'c1', changed: paths.map((p) => file(p, 'M', 'implementation')) });
export function run() {
  const inside = showRefactorScope({ refactor: true, proposal, commits: [step(['pkg/lib/a.mjs'])] });
  assert.equal(inside.verdict, 'PASS');
  const outside = showRefactorScope({ refactor: true, proposal, commits: [step(['pkg/lib/a.mjs', 'pkg/api/new.mjs'])] });
  assert.equal(outside.verdict, 'FAIL');
  assert.deepEqual(outside.findings.map((f) => [f.kind, f.commit, f.path]), [['out-of-scope', 'c1', 'pkg/api/new.mjs']]);
  assert.match(outside.message, /review/, 'the finding does not hand the judgement to the review');
  assert.equal(showRefactorScope({ refactor: false, proposal, commits: [step(['pkg/api/new.mjs'])] }).applies, false, 'a Change that is not a refactoring was judged');
  for (const bad of [{ refactor: true, commits: [step(['x'])] }, { refactor: true, proposal: { ...proposal, scope: [] }, commits: [step(['x'])] }, { refactor: true, proposal: { ...proposal, promise: '' }, commits: [step(['x'])] }]) {
    assert.equal(showRefactorScope(bad).verdict, 'UNKNOWN', 'a refactoring without a promise, an improvement or a scope was judged');
  }
}
test(id, () => run());
