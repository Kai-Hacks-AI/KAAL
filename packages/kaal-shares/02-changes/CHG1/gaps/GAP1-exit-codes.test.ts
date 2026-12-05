/*---
id: TC401
guid: 510263f9-2bd5-4b11-8fe5-9f69fa3d1a91
verifies: [3d2ec9d5-2b9e-4a1b-ba97-e85506e4134d]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { library, ok, run } from './delta.ts';

test('GAP1: the delta exists', async () => {
  const s = await library();
  assert.ok(s, 'the library entry exists');
  assert.equal(s.exitCodeOf(s.createResult({ ...ok, outcome: 'UNKNOWN' })), 2);
  assert.equal(s.outcomeOfExit(0), 'FAILED');
});
