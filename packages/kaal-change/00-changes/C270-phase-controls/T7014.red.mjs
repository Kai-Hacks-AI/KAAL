// Case change/T7014 tests: change/G22
import test from 'node:test';
import assert from 'node:assert/strict';
import { limitDoTurn } from '../../lib/limit-do-turn.mjs';
import { implementing } from './fixtures.mjs';
export const id = 'change/T7014';
export const tests = ['change/G22'];
export const closes = ['change/G22'];
export const title = 'limit Do Turn: a refactoring is judged like any implementation commit, its claimed benefit is a Case that turns GREEN';
export function run() {
  const claimed = limitDoTurn({ commits: [{ ...implementing({ T1: 'GREEN', T9: 'RED' }, { T1: 'GREEN', T9: 'GREEN' }), refactor: true }] });
  assert.equal(claimed.verdict, 'PASS', 'a refactoring that turns its benefit Case was not passed');
  const bare = limitDoTurn({ commits: [{ ...implementing({ T1: 'GREEN' }, { T1: 'GREEN' }), refactor: true }] });
  assert.equal(bare.verdict, 'FAIL', 'a refactoring that turns no Case was exempt');
  assert.deepEqual(bare.findings.map((f) => f.kind), ['no-turn']);
}
test(id, () => run());
