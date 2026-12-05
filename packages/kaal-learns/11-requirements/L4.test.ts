/*---
id: L4
guid: f93d9e96-c607-4a2e-92ac-87376c30c400
verifies: [00937617-c7ee-434e-9991-1f8ea511f75c]
---*/
// RED at PLAN: the check does not exist yet (GAP1).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { check, conforming, pkg, prefix, record, run } from './support.ts';

test('L4: a package without learnings is UNKNOWN and exits non-zero', () => {
  const r = check(pkg({ 'README.md': 'x' }));
  assert.equal(r.verdict, 'UNKNOWN');
  assert.ok(r.status !== 0, 'UNKNOWN is never a pass');
});
