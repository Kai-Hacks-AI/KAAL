/*---
id: TC670
guid: 05bd2ce6-ca7c-4582-8fcf-f74a364237a6
verifies: [37a8d574-bddb-4880-a3d3-4b731b123e00]
---*/
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { changed, plan, run, script, world } from './plans-facts.fixture.ts';

const P = 'packages/kaal-x', Q = 'packages/kaal-y';
test('GAP3: only plan paths, even of several capabilities, is plan-only', () => {
  const r = world({ ...plan(P, 'PLN1'), ...plan(Q, 'PLN2') });
  const a = run(r, [changed(r, [`${P}/02-plans/PLN1/plan.md`, `${Q}/02-plans/PLN2/plan.md`])]);
  assert.match(a.out, /^plans \(provisional\): delivery: plan-only \(2 paths\)$/m);
});
test('GAP3: a plan with anything else is mixed, with both counts', () => {
  const r = world(plan(P, 'PLN1'));
  const a = run(r, [changed(r, [`${P}/02-plans/PLN1/plan.md`, `${P}/13-source/x.ts`, 'README.md'])]);
  assert.match(a.out, /^plans \(provisional\): delivery: mixed \(1 plan paths, 2 other paths\)$/m);
});
test('GAP3: a delivery that touches no planning scope says so and reads nothing', () => {
  const r = world(plan(P, 'PLN1'));
  const a = run(r, [changed(r, ['README.md', `${P}/02-changes/CHG1/plan.md`])]);
  assert.equal(a.code, 0); assert.match(a.out, /^plans \(provisional\): nothing to check \(no planning scope touched\)$/m); assert.ok(!/delivery:/.test(a.out), a.out);
});
test('GAP3: a usage error is the only failure', () => {
  const s = spawnSync('bash', [script], { encoding: 'utf8' }); assert.equal(s.status, 1); assert.match(s.stdout + s.stderr, /usage/i);
});
