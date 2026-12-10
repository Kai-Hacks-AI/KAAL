/*---
id: TC60
guid: 0f6065fb-98c8-4de3-b3b1-5a8a545e5abd
verifies: [9785d406-02db-4aca-8c65-06f9f8a0c314]
---*/
// Change Case of CHG18: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const index = readFileSync(new URL('13-source/index.ts', root), 'utf8');

test('TC60 verifies GAP2: the public library exports fetchTarball', () => {
  assert.match(index, /\bfetchTarball\b/);
});
