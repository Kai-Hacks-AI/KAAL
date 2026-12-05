/*---
id: TC405
guid: f492a491-dbe1-49f9-b054-932ca5d9214b
verifies: [6831e065-ca14-426b-8184-b6aa4a7b2e65]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { library, ok, run } from './delta.ts';

test('GAP5: the delta exists', async () => {
  const s = await library();
  assert.ok(s, 'the library entry exists');
  assert.equal('outcome' in s.createResult({ tool: 't', kind: 'judgement', execution: 'completed', conclusion: 'c' }), false);
});
