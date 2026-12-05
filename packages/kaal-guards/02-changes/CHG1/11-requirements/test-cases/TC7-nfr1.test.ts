/*---
id: TC7
guid: 0192d403-d698-457f-8fb4-8d443e0bef60
verifies: [14ab77a3-2e3a-4bf4-a126-eedcf30b2d63]
---*/
// Pass criterion: The report has no verdict field, and the package contains no hook, workflow or ruleset it wrote.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, declare, exit } from './support.ts';

test('executes and reports only', () => {
  const { report } = run({ 'guards.json': declare('g', exit(0)) });
  assert.ok(report, 'a report is printed');
  for (const key of ['verdict', 'passed', 'met', 'wired']) assert.equal(key in report, false);
});
