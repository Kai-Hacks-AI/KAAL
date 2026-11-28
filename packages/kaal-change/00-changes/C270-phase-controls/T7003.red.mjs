// Case change/T7003 tests: change/G22
import test from 'node:test';
import assert from 'node:assert/strict';
import { holdPlanVerdicts } from '../../lib/hold-plan-verdicts.mjs';
import { adding, commit, file, implementing, record, verdicts } from './fixtures.mjs';
export const id = 'change/T7003';
export const tests = ['change/G22'];
export const closes = ['change/G22'];
export const title = 'hold Plan Verdicts: no existing verdict changes in any commit that is not an implementation commit or a merge of the base';
export function run() {
  assert.equal(holdPlanVerdicts({ commits: [adding(['T8']), record()] }).verdict, 'PASS');
  const changed = holdPlanVerdicts({ commits: [commit({ before: verdicts({ T1: 'GREEN' }), after: verdicts({ T1: 'RED', T8: 'RED' }), changed: [file('pkg/T8.red.mjs', 'A', 'case')] })] });
  assert.equal(changed.verdict, 'FAIL');
  assert.deepEqual(changed.findings, [{ kind: 'changed', commit: 'c1', case: 'T1', from: 'GREEN', to: 'RED' }]);
  const recordChange = holdPlanVerdicts({ commits: [record({ T1: 'RED' }, { after: { T1: 'GREEN' } })] });
  assert.equal(recordChange.verdict, 'FAIL', 'a record commit that turned a Case went unnoticed');
  assert.deepEqual(recordChange.findings.map((f) => f.kind), ['changed']);
  const turning = holdPlanVerdicts({ commits: [implementing({ T1: 'RED' }, { T1: 'GREEN' })] });
  assert.equal(turning.applies, false, 'an implementation commit is judged by the DO family');
  const unknown = holdPlanVerdicts({ commits: [record({ T1: 'GREEN' }, { after: { T1: 'UNKNOWN' } })] });
  assert.equal(unknown.verdict, 'UNKNOWN');
}
test(id, () => run());
