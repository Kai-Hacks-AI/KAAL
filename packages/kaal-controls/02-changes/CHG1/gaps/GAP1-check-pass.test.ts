/*---
id: TC201
guid: 6c8b1085-4cc5-4f14-a399-dc682d160b56
verifies: [3ee89a65-9a12-48bd-923d-6094b4f14c5e]
---*/
// Change Case: it lives in the Change, verifies the gap on its own fixture and dies with CHG1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { check, exitCodeOf } from './support.ts';

test('GAP1 is closed', async () => {
  const r = check(['g1'], { cases: { g1: 'GREEN' }, execution: { g1: 'succeeded' }, complete: true });
  assert.equal(r.result.outcome, 'PASS');
  assert.equal(r.status, await exitCodeOf(r.result));
});
