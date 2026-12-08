/*---
id: TC18
guid: ac06e308-449b-4b64-b941-2dbdf6d53c62
verifies: [09840103-5ad0-42d6-b7ba-e196c7ca2987]
---*/
// Change Case of CHG5: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { observeHost } from '@kaihacksai/kaal-hosts';

test('TC18 verifies GAP1: HOSTS answers observeHost', async () => {
  const r = await observeHost();
  assert.ok((r.detail as { facts?: unknown } | undefined)?.facts, JSON.stringify(r));
});
