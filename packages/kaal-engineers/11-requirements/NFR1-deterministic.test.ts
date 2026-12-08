/*---
id: TC437
guid: 832ac45b-bd81-4929-a32c-f55e11ccfb4a
verifies: [e6c5434e-f3fd-4afb-ba23-c64a6ba52dbe]
---*/
// Target Case, RED until the DO delivers the package.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { file, run, workflows } from './support.ts';

test('NFR1: the same input gives the same bytes', () => {
  const a = run(['verify', 'workflow', file('w.yml', workflows.matrixName)]);
  const b = run(['verify', 'workflow', file('w.yml', workflows.matrixName)]);
  assert.ok(a.stdout.length > 0, 'the command answered');
  assert.equal(a.stdout, b.stdout);
});
