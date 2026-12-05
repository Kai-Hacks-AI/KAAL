/*---
id: TC1
guid: 8bb179eb-71d2-4715-91a8-36aac2dad5d1
verifies: [9c801e33-1d2e-4f5a-9885-544cbbf7d50d]
---*/
// Pass criterion: Only the requested subject's safeguards run, each from its own folder, the report names each, and it lists both declared subjects.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, declare, exit, codes } from './support.ts';

test('the subject\'s safeguards run where declared', async () => {
  const { status, report } = run({
    'a/guards.json': declare('first', `node -e "console.log(process.cwd())"`),
    'a/b/guards.json': declare('second', `node -e "console.log(process.cwd())"`),
    'c/guards.json': declare('other', exit(1), 'publication'),
  });
  assert.ok(report, 'a report is printed');
  assert.equal(report.subject, 'promotion');
  assert.deepEqual([...report.subjects].sort(), ['promotion', 'publication']);
  assert.equal(report.safeguards.length, 2);
  for (const s of report.safeguards) {
    assert.equal(s.ran, true);
    assert.ok(s.stdout.trim().endsWith(s.folder.replace(/\/$/, '')), 'ran from its declaring folder');
    assert.ok(s.name && s.command);
  }
  assert.equal(status, (await codes()).PASS);
});
