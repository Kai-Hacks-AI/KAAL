/*---
id: TC432
guid: e455662f-47dc-473f-80cf-70e5fb6c27a7
verifies: [74d67248-2df9-46c1-80db-0d17e77ac911]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG4.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { builtRoot, library } from '../11-requirements/test-cases/support.ts';

test('GAP17: the delta exists', async () => {
  const root = builtRoot();
  assert.ok(root, 'the built package exists');
  const s = await library(root);
  assert.match(String(s?.selfCheckHelp?.()), /verify self/);
});
