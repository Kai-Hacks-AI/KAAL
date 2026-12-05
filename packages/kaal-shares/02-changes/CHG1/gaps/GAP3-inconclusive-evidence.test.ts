/*---
id: TC403
guid: 6e087ca4-b0b8-4f18-985b-5acfb5954acc
verifies: [3fdfa8a8-fcfd-471a-9d98-9a0902f90088]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { library, ok, run } from './delta.ts';

test('GAP3: the delta exists', async () => {
  const s = await library();
  assert.ok(s, 'the library entry exists');
  assert.equal(s.createResult({ ...ok, outcome: 'PASS', evidence: { valid: true, complete: false } }).outcome, 'UNKNOWN');
});
