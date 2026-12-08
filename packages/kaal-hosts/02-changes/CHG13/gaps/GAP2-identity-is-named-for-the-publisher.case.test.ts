/*---
id: TC47
guid: 7d0698d4-bf80-4456-b6c5-2b15b57d95e1
verifies: [510572a1-aba1-4c7e-a6e4-22a1521b2c75]
---*/
// Change Case of CHG13: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as hosts from '@kaihacksai/kaal-hosts';
test('TC47 verifies GAP2: the library offers appIdentity and no function named for the Publisher', () => {
  assert.equal(typeof (hosts as Record<string, unknown>).appIdentity, 'function');
  assert.equal((hosts as Record<string, unknown>).publisherIdentity, undefined);
});
