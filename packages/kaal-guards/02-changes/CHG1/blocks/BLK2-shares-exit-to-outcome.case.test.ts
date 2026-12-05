/*---
id: TC22
guid: 0e628c60-1cf3-4beb-b14e-98c01c5f150b
verifies: [a9279d08-8d0a-4e42-8373-d423103b5f11]
---*/
// The supplier names the function; the names below are placeholders until the supplier confirms them.
// Change Case: it lives in the Change, checks exactly the need of BLK2 and dies with this Change. RED until the supplier delivers.
import assert from 'node:assert/strict';
import { test } from 'node:test';

test('BLK2: a safeguard exit code maps to one outcome', async () => {
  const shares: any = await import('@kaihacksai/kaal-shares');
  assert.equal(typeof shares.outcomeOfExit, 'function');
  const kinds = [0, 1, 2, 3, 42].map((code) => shares.outcomeOfExit(code));
  assert.deepEqual(kinds.slice(0, 3), ['PASS', 'FAIL', 'UNKNOWN']);
  for (const k of kinds.slice(3)) assert.ok(!['PASS', 'FAIL'].includes(k), 'a code the contract does not call PASS or FAIL is neither');
});
