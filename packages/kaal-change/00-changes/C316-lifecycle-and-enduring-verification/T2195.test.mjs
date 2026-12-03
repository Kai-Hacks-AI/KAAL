// Case change/T2195 tests: change/G30
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeClosure } from '../../lib/closure.mjs';
export const id = 'change/T2195';
export const tests = ['change/G30'];
export const closes = ['change/G30'];
export const title = 'closure is derived from act.md at head and base, never stored: open, closing, closed, and a stored or contradictory fact is UNKNOWN';
const at = (base, head) => judgeClosure({ base: { hasAct: base }, head: { hasAct: head } });
export function run() {
  assert.equal(at(false, false).state, 'open');
  assert.equal(at(false, true).state, 'closing');
  assert.equal(at(true, true).state, 'closed');
  for (const r of [at(false, false), at(false, true), at(true, true)]) assert.equal(r.verdict, 'PASS');
  for (const r of [at(true, false), at(undefined, true), at(false, 'yes'), judgeClosure({ base: { hasAct: false, state: 'open' }, head: { hasAct: true } })]) {
    assert.equal(r.verdict, 'UNKNOWN');
    assert.equal(r.state, undefined);
  }
}
test(id, () => run());
