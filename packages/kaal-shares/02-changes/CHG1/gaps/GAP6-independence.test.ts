/*---
id: TC406
guid: ce9316cd-adff-4485-8a5d-019c43f374ba
verifies: [706b578e-1fe6-4d93-91df-50974a708985]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { library, ok, run } from './delta.ts';

test('GAP6: the delta exists', async () => {
  const s = await library();
  assert.ok(s, 'the package ships a library to inspect');
  assert.equal(typeof s.exitCodeOf, 'function');
});
