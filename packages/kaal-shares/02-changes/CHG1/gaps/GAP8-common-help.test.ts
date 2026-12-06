/*---
id: TC408
guid: 58f2370f-b8e1-42ce-80f7-4f64dbbdf1cc
verifies: [9883ba8e-d57d-46bc-bb1d-49feab3ce641]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { library, run } from './delta.ts';

test('GAP8: the delta exists', async () => {
  const s = await library();
  assert.ok(s, 'the library entry exists');
  assert.equal(s.isHelpRequest(['--help']), true);
});
