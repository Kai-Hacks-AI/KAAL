// Case change/T2196 tests: change/G30
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeClosure } from '../../lib/closure.mjs';
export const id = 'change/T2196';
export const tests = ['change/G30'];
export const closes = ['change/G30'];
export const title = 'a closed Change is cold: its judgment applies to nothing and says closed, nothing to run';
export function run() {
  const r = judgeClosure({ base: { hasAct: true }, head: { hasAct: true } });
  assert.equal(r.verdict, 'PASS');
  assert.equal(r.applies, false);
  assert.ok(r.message.includes('closed, nothing to run'));
  for (const s of [[false, false], [false, true]]) assert.equal(judgeClosure({ base: { hasAct: s[0] }, head: { hasAct: s[1] } }).applies, true);
}
test(id, () => run());
