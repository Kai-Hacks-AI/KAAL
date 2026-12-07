/*---
id: TC202
guid: a039f289-20a2-4d3c-bc03-de1665df92ca
verifies: [b7f20265-c5df-4165-b4f1-c82d764705ce]
---*/
// Change Case: it lives in the Change, verifies the gap on its own fixture and dies with CHG1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { check, exitCodeOf } from './support.ts';

test('GAP2 is closed', async () => {
  const r = check(['g1'], { cases: { g1: 'RED' }, execution: { g1: 'succeeded' }, complete: true });
  assert.equal(r.result.outcome, 'FAIL');
  assert.equal(r.status, await exitCodeOf(r.result));
  // An established RED (a required Case reported RED, executed) is FAIL beside unusable evidence for another Case or an incomplete run.
  const mixed = check(['g1', 'g2'], { cases: { g1: 'RED' }, execution: { g1: 'succeeded' }, complete: true });
  assert.equal(mixed.result.outcome, 'FAIL');
  assert.equal(check(['g1'], { cases: { g1: 'RED' }, execution: { g1: 'succeeded' }, complete: false }).result.outcome, 'FAIL');
  assert.equal(mixed.status, await exitCodeOf(mixed.result));
});
