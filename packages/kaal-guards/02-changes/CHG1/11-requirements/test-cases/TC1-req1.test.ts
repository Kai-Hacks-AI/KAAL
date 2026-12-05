/*---
id: TC1
guid: 8bb179eb-71d2-4715-91a8-36aac2dad5d1
verifies: [9c801e33-1d2e-4f5a-9885-544cbbf7d50d]
---*/
// Pass criterion: Both declared guards run, each from its own folder, and the report names each by folder, name and command.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, declare, exit } from './support.ts';

test('declared guards run where declared', () => {
  const { status, report } = run({
    'a/guards.json': declare('first', `node -e "console.log(process.cwd())"`),
    'a/b/guards.json': declare('second', `node -e "console.log(process.cwd())"`),
  });
  assert.ok(report, 'a report is printed');
  assert.equal(report.guards.length, 2);
  for (const guard of report.guards) {
    assert.equal(guard.ran, true);
    assert.ok(guard.stdout.trim().endsWith(guard.folder.replace(/\/$/, '')), 'ran from its declaring folder');
    assert.ok(guard.name && guard.command);
  }
  assert.equal(status, 0);
});
