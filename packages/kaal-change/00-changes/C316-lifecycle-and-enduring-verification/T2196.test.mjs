// Case change/T2196 tests: change/G30
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeClosure } from '../../lib/closure.mjs';
export const id = 'change/T2196';
export const tests = ['change/G30'];
export const closes = ['change/G30'];
export const title = 'a closed Change is cold: its judgment applies to nothing and says closed, nothing to run';
export function run() {
  const r = judgeClosure({ folder: { names: ['C1.md', 'act.md'] } });
  assert.equal(r.verdict, 'PASS');
  assert.equal(r.applies, false);
  assert.ok(r.message.includes('closed, nothing to run'));
  assert.equal(judgeClosure({ folder: { names: ['C1.md'] } }).applies, true);
}
test(id, () => run());
