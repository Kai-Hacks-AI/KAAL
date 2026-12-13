/*---
id: TC4
guid: f93d9e96-c607-4a2e-92ac-87376c30c400
verifies: [00937617-c7ee-434e-9991-1f8ea511f75c]
---*/
// RED at PLAN: the check does not exist yet (GAP1).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { check, pkg } from './support.ts';

test('TC4: a package with no learnings reports records 0 and a no-learnings fact, and never a verdict', () => {
  const r = check(pkg({ 'README.md': 'x' }));
  assert.equal(r.records, 0);
  assert.deepEqual(r.facts.map((f) => f.code), ['no-learnings']);
  assert.ok(!('verdict' in r), 'the check reports facts; CONTROLS judges');
  assert.equal(r.status, 0, 'a reported fact is not a tool failure');
});
