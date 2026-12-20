/*---
id: TC671
guid: 7414bf3c-0ba3-4911-ba40-99ecd0ce5191
verifies: [23ece252-09f8-4f84-bb51-194e9274f28a]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { changed, plan, run, snapshot, world } from './plans-facts.fixture.ts';

const P = 'packages/kaal-x', Q = 'packages/kaal-y';
const files = { ...plan(P, 'PLN1', { cases: ['gaps/a.case.test.ts'], blocks: { BLK1: 'Needs the verifier' } }), ...plan(Q, 'PLN2'), 'README.md': 'x' };

test('GAP4: --all states the facts of every plan of every planning scope and nothing else', () => {
  const r = world(files); const a = run(r, ['--all']);
  assert.equal(a.code, 0); assert.match(a.out, /PLN1\/plan\.md: id PLN1/); assert.match(a.out, /PLN2\/plan\.md: id PLN2/); assert.ok(!/delivery:/.test(a.out), a.out);
});
test('GAP4: the report writes nothing to the tree', () => {
  const r = world(files); const before = snapshot(r); run(r, ['--all']); assert.deepEqual(snapshot(r), before);
});
test('GAP4: the lines for a plan are the same lines the changed-paths entry gives', () => {
  const r = world(files);
  const one = run(r, [changed(r, [`${P}/02-plans/PLN1/plan.md`])]).out.split('\n').filter((l) => /PLN1\/plan\.md/.test(l));
  const all = run(r, ['--all']).out.split('\n').filter((l) => /PLN1\/plan\.md/.test(l));
  assert.ok(one.length > 0); assert.deepEqual(all, one);
});
test('GAP4: a tree with no planning scope says so', () => {
  const r = world({ 'README.md': 'x' }); const a = run(r, ['--all']); assert.match(a.out, /^plans \(provisional\): nothing to check \(no planning scope touched\)$/m);
});
