// Case change/T2207 tests: change/G31
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeHistory } from '../../lib/history.mjs';
export const id = 'change/T2207';
export const tests = ['change/G31'];
export const closes = ['change/G31'];
export const title = 'history is kept: removing a record at the ACT is record-removed, while moving or removing a Case is not';
export function run() {
  const before = ['00-changes/C9/C9.md', '00-changes/C9/evidence.md', '00-changes/C9/T1.test.mjs'];
  const kept = judgeHistory({ phase: 'ACT', before, after: ['00-changes/C9/C9.md', '00-changes/C9/evidence.md', '02-requirements/F1/T1.test.mjs', '00-changes/C9/act.md'] });
  assert.equal(kept.verdict, 'PASS');
  const gone = judgeHistory({ phase: 'ACT', before, after: ['00-changes/C9/C9.md', '00-changes/C9/act.md'] });
  assert.equal(gone.verdict, 'FAIL');
  assert.deepEqual(gone.findings, [{ kind: 'record-removed', entry: '00-changes/C9/evidence.md' }]);
  assert.equal(judgeHistory({ phase: 'DO', before, after: before }).applies, false, 'only the ACT is judged');
}
test(id, () => run());
