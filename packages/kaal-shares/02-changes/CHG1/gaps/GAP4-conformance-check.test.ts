/*---
id: TC404
guid: bfcbadca-aba7-46f9-bac0-0ae7cf6bdff7
verifies: [63bb4e6a-42e0-4b3d-9742-1c64a5b05a64]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { library, ok, run } from './delta.ts';

test('GAP4: the delta exists', async () => {
  assert.equal(run(['check']).status, 3);
});
