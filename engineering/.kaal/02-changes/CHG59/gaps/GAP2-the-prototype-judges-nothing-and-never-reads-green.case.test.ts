/*---
id: TC669
guid: b56052df-e187-4a35-ab46-66cd953a3378
verifies: [bc80fbc6-9395-4d1e-9c47-fa8d5e66ce87]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { changed, plan, run, world } from './plans-facts.fixture.ts';

const P = 'packages/kaal-x';
test('GAP2: every line is labelled provisional and none states readiness or a block state', () => {
  const r = world({ ...plan(P, 'PLN1', { cases: ['gaps/a.case.test.ts'], blocks: { BLK1: 'Needs the verifier' } }) });
  const a = run(r, [changed(r, [`${P}/02-plans/PLN1/plan.md`])]);
  const lines = a.out.split('\n').filter(Boolean);
  assert.ok(lines.length > 0); for (const l of lines) assert.match(l, /^plans \(provisional\): /, l);
  assert.ok(!/\b(ready|READY|GREEN|RED|PASS|FAIL|blocked|blocks it|releases)\b/.test(a.out), 'no judgement: ' + a.out);
});
test('GAP2: every linked Case existing is not read as ready: the lines say exists, never a state or a verdict', () => {
  const r = world({ ...plan(P, 'PLN1', { cases: ['gaps/a.case.test.ts', 'gaps/b.case.test.ts'], blocks: { BLK1: 'Needs the verifier' } }), [`${P}/02-plans/PLN1/gaps/a.case.test.ts`]: '// a\n', [`${P}/02-plans/PLN1/gaps/b.case.test.ts`]: '// b\n' });
  const a = run(r, [changed(r, [`${P}/02-plans/PLN1/plan.md`])]);
  assert.match(a.out, /case gaps\/a\.case\.test\.ts exists/); assert.match(a.out, /case gaps\/b\.case\.test\.ts exists/);
  assert.ok(!/\b(ready|READY|complete|done|satisfied|passes?|passing|green|GREEN|RED|PASS|FAIL|blocked)\b/i.test(a.out.replace(/plans \(provisional\)/g, '')), 'no readiness implied: ' + a.out);
});
test('GAP2: a missing frontmatter is UNKNOWN with its reason, not skipped and not an error', () => {
  const r = world(plan(P, 'PLN1', { frontmatter: false }));
  const a = run(r, [changed(r, [`${P}/02-plans/PLN1/plan.md`])]);
  assert.equal(a.code, 0); assert.match(a.out, /^plans \(provisional\): .*PLN1\/plan\.md: frontmatter UNKNOWN \(.+\)$/m);
});
test('GAP2: a changed plan folder with no plan.md is UNKNOWN, and a deleted plan is not invented', () => {
  const r = world({ [`${P}/02-plans/PLN3/blocks/BLK1.md`]: '# x\n' });
  const a = run(r, [changed(r, [`${P}/02-plans/PLN3/blocks/BLK1.md`, `${P}/02-plans/PLN4/plan.md`])]);
  assert.match(a.out, /PLN3\/plan\.md: UNKNOWN \(/); assert.match(a.out, /PLN4\/plan\.md: UNKNOWN \(/); assert.equal(a.code, 0);
});
