/*---
id: TC433
guid: b01fd3f2-8201-4c4d-aea5-224b34e7dd78
verifies: [45539edd-dc02-4db2-b7d0-50dd3d787c0d]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG4.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { builtRoot, library } from '../11-requirements/test-cases/support.ts';

test('GAP18: the delta exists', async () => {
  const root = builtRoot();
  assert.ok(root, 'the built package exists');
  const s = await library(root);
  assert.equal(s?.interpretRun?.({ exit: 127, stdout: '', kind: 'deterministic' })?.invocation, 'FAILED');
});
