/*---
id: TC668
guid: f312122c-4ca6-43e2-bf39-9f0b13b339f2
verifies: [a2c48b3b-8d1a-4624-a1c5-d04ecd435b8d]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { changed, plan, run, world } from './plans-facts.fixture.ts';

const P = 'packages/kaal-x';
test('GAP1: the frontmatter, the linked Cases and the blocks of a changed plan are stated as facts', () => {
  const r = world({ ...plan(P, 'PLN1', { id: 'PLN1', guid: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', cases: ['gaps/a.case.test.ts', 'gaps/gone.case.test.ts'], blocks: { BLK1: 'Needs the verifier' } }), [`${P}/02-plans/PLN1/gaps/a.case.test.ts`]: '// case\n' });
  const a = run(r, [changed(r, [`${P}/02-plans/PLN1/plan.md`])]);
  assert.equal(a.code, 0);
  assert.match(a.out, /^plans \(provisional\): packages\/kaal-x\/02-plans\/PLN1\/plan\.md: id PLN1 guid aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa$/m);
  assert.match(a.out, /^plans \(provisional\): .*plan\.md: case gaps\/a\.case\.test\.ts exists$/m);
  assert.match(a.out, /^plans \(provisional\): .*plan\.md: case gaps\/gone\.case\.test\.ts missing$/m);
  assert.match(a.out, /^plans \(provisional\): .*plan\.md: block BLK1: Needs the verifier$/m);
});
test('GAP1: only the changed plans are read, and a change inside a plan folder names that plan', () => {
  const r = world({ ...plan(P, 'PLN1'), ...plan(P, 'PLN2') });
  const a = run(r, [changed(r, [`${P}/02-plans/PLN2/blocks/BLK9.md`])]);
  assert.match(a.out, /PLN2\/plan\.md: id PLN2/); assert.ok(!/PLN1/.test(a.out), a.out);
});
test('GAP1: every line also reaches the job summary', () => {
  const r = world(plan(P, 'PLN1')); const a = run(r, [changed(r, [`${P}/02-plans/PLN1/plan.md`])]);
  assert.match(a.summary, /plans \(provisional\): .*PLN1\/plan\.md: id PLN1/);
});
