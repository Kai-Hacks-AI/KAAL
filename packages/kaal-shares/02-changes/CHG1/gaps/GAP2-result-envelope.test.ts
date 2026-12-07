/*---
id: TC402
guid: f0e12ff3-f374-46ec-96ba-dab8ece907fb
verifies: [efbf3c46-87f1-4140-b825-2ea75514f3a3]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { library, ok, run } from './delta.ts';

test('GAP2: the delta exists', async () => {
  const s = await library();
  assert.ok(s, 'the library entry exists');
  assert.equal(s.createResult({ ...ok, outcome: 'PASS' }).schema, 'kaal-shares/result@1');
});
