/*---
id: TC21
guid: b6732ded-0107-43ea-93d2-9d5c5b26e7db
verifies: [7dad6fe7-05e4-4114-9686-bb4a8ad53c6e]
---*/
// Change Case of CHG7: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { publisherIdentity } from '@kaihacksai/kaal-hosts';

const declarations = fileURLToPath(new URL('../../../13-source/github-apps/', import.meta.url));

test('TC21 verifies GAP1: an unrecorded App id is reported as null and the result passes', () => {
  const result = publisherIdentity({ declarations });
  assert.equal(result.outcome, 'PASS', JSON.stringify(result));
  assert.equal((result.detail as { appId: unknown }).appId, null);
  assert.ok(result.diagnostics.some((d: { code: string }) => d.code === 'app-id-not-recorded'));
});
