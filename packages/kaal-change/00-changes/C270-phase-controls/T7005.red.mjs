// Case change/T7005 tests: change/G22
import test from 'node:test';
import assert from 'node:assert/strict';
import { holdDoGreen } from '../../lib/hold-do-green.mjs';
import { implementing, record } from './fixtures.mjs';
export const id = 'change/T7005';
export const tests = ['change/G22'];
export const closes = ['change/G22'];
export const title = 'hold Do Green: a Case that was GREEN before an implementation commit is GREEN after it';
export function run() {
  assert.equal(holdDoGreen({ commits: [implementing({ T1: 'GREEN', T2: 'RED' }, { T1: 'GREEN', T2: 'GREEN' })] }).verdict, 'PASS');
  const regressed = holdDoGreen({ commits: [implementing({ T1: 'GREEN', T2: 'RED' }, { T1: 'RED', T2: 'GREEN' })] });
  assert.equal(regressed.verdict, 'FAIL');
  assert.deepEqual(regressed.findings, [{ kind: 'regressed', commit: 'c1', case: 'T1', to: 'RED' }]);
  assert.equal(holdDoGreen({ commits: [implementing({ T1: 'GREEN' }, { T1: 'UNKNOWN' })] }).verdict, 'UNKNOWN', 'a Case that is no longer observed passed');
  assert.equal(holdDoGreen({ commits: [record()] }).applies, false);
}
test(id, () => run());
