/*---
id: TC67
guid: 37d3b5f8-739e-436a-ab7b-df94f422dbbc
verifies: [24c796d5-30a3-4a6d-8e2e-0bce23d93def]
---*/
// Change Case of CHG20: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const index = readFileSync(new URL('13-source/index.ts', root), 'utf8');

test('TC67 verifies GAP2: the public library exports runNode, npmEntry', () => {
  assert.match(index, /\brunNode\b/);
  assert.match(index, /\bnpmEntry\b/);
});
