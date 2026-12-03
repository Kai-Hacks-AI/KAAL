// Case change/T2195 tests: change/G30
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeClosure } from '../../lib/closure.mjs';
export const id = 'change/T2195';
export const tests = ['change/G30'];
export const closes = ['change/G30'];
export const title = 'closure is derived from the Change folder content, never stored and never from act.md at a base or head: open or closed, and missing or contradictory folder content is UNKNOWN';
const of = (names) => judgeClosure({ folder: { names } });
export function run() {
  assert.equal(of(['C1.md', 'T1.test.mjs']).state, 'open');
  assert.equal(of(['C1.md', 'act.md']).state, 'closed');
  for (const r of [of(['C1.md']), of(['C1.md', 'act.md'])]) assert.equal(r.verdict, 'PASS');
  for (const r of [judgeClosure({}), judgeClosure({ folder: null }), judgeClosure({ folder: { names: 'x' } }), judgeClosure({ folder: { names: ['act.md'], state: 'open' } }), judgeClosure({ base: { hasAct: false }, head: { hasAct: true } })]) {
    assert.equal(r.verdict, 'UNKNOWN');
    assert.equal(r.state, undefined);
  }
  assert.ok(/closing/.test(of(['act.md']).message), 'names that closing is not established by folder content');
}
test(id, () => run());
