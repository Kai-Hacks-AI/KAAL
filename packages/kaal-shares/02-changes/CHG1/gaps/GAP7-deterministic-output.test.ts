/*---
id: TC407
guid: c687d5ac-6096-4814-9105-348d16ad8a2d
verifies: [1d9ccb60-b84f-49ac-8e58-c5d1cb226de3]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { library, ok, run } from './delta.ts';

test('GAP7: the delta exists', async () => {
  const s = await library();
  assert.ok(s, 'the library entry exists');
  const r = s.createResult({ ...ok, outcome: 'PASS' });
  assert.equal(s.serialize(r), s.serialize(r));
});
