/*---
id: TC5
guid: 28fc92a4-8995-43f1-b5d7-a250c01f29f4
verifies: [78b5b230-6097-406c-8f63-4e0573dbf23a]
---*/
// Pass criterion: Declarations under node_modules, .git and dist do not run and the report lists those folders as skipped.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, declare, exit } from './support.ts';

test('traversal excludes installed and generated folders', () => {
  const { report } = run({
    'guards.json': declare('own', exit(0)),
    'node_modules/dep/guards.json': declare('dep', exit(1)),
    '.git/guards.json': declare('git', exit(1)),
    'dist/guards.json': declare('built', exit(1)),
  });
  assert.ok(report, 'a report is printed');
  assert.deepEqual(report.safeguards.map((x: any) => x.name), ['own']);
  for (const folder of ['node_modules', '.git', 'dist']) {
    assert.ok(report.skipped.some((s: string) => s.includes(folder)), `${folder} is listed as skipped`);
  }
});
