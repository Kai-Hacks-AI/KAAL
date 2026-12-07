/*---
id: TC2
guid: f1225768-df3a-4b1b-8514-d82527b68016
verifies: [08dc6eee-32f5-4c47-aa7d-1dae65c43cbc]
---*/
// Pass criterion: The register lists where, what, which checks and whether active for each point, filters by subject and by boundary, and has no verdict or classification field.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { codes, declare, guards, point, workspace } from './support.ts';

test('the register answers the four questions', () => {
  const dir = workspace({
    'guards.json': declare(
      point('P1', 'admission', 'into hotfixing', ['tests-bug2', 'ctl-admit']),
      point('P2', 'exit', 'into main', ['tests-bug2', 'ctl-exit'], { active: false }),
    ),
  });
  const all = guards(['register', dir]);
  assert.ok(all.detail, 'a result is printed');
  const p1 = all.detail.points.find((p: any) => p.id === 'P1');
  assert.equal(p1.at, 'into hotfixing');
  assert.equal(p1.subject, 'admission');
  assert.deepEqual(p1.checks.map((c: any) => c.id), ['tests-bug2', 'ctl-admit']);
  assert.equal(typeof p1.declaredActive, 'boolean');
  assert.deepEqual(guards(['register', '--subject', 'exit', dir]).detail.points.map((p: any) => p.id), ['P2']);
  assert.deepEqual(guards(['register', '--at', 'into hotfixing', dir]).detail.points.map((p: any) => p.id), ['P1']);
  for (const key of ['verdict', 'passed', 'classification', 'preventive', 'detective']) assert.equal(key in all.detail, false);
});
