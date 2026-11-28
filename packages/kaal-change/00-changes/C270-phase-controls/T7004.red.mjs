// Case change/T7004 tests: change/G22
import test from 'node:test';
import assert from 'node:assert/strict';
import { limitDoTurn } from '../../lib/limit-do-turn.mjs';
import { adding, implementing } from './fixtures.mjs';
export const id = 'change/T7004';
export const tests = ['change/G22'];
export const closes = ['change/G22'];
export const title = 'limit Do Turn: an implementation commit turns exactly one Case from RED to GREEN, and several together challenge the PLAN';
export function run() {
  assert.equal(limitDoTurn({ commits: [implementing({ T1: 'RED', T2: 'RED' }, { T1: 'GREEN', T2: 'RED' })] }).verdict, 'PASS');
  const together = limitDoTurn({ commits: [implementing({ T1: 'RED', T2: 'RED' }, { T1: 'GREEN', T2: 'GREEN' })] });
  assert.equal(together.verdict, 'FAIL');
  assert.deepEqual(together.findings.map((f) => [f.kind, f.commit, f.cases]), [['together', 'c1', ['T1', 'T2']]]);
  assert.match(together.findings[0].challenge, /decomposed/, 'the finding does not challenge the PLAN');
  const none = limitDoTurn({ commits: [implementing({ T1: 'RED' }, { T1: 'RED' })] });
  assert.equal(none.verdict, 'FAIL');
  assert.deepEqual(none.findings.map((f) => f.kind), ['no-turn']);
  assert.equal(limitDoTurn({ commits: [adding(['T8'])] }).applies, false, 'a commit that changes no implementation was judged');
}
test(id, () => run());
