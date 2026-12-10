/*---
id: TC75
guid: 072e51ff-b133-4f4e-a456-d61d6c0216da
verifies: [b2a890a3-d367-42e1-af3f-e541f66dc09f]
---*/
// Change Case of CHG21: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const index = readFileSync(new URL('13-source/index.ts', root), 'utf8');

test('TC75 verifies GAP1: the public library exports gitTagsAt, gitResolve', () => {
  assert.match(index, /\bgitTagsAt\b/);
  assert.match(index, /\bgitResolve\b/);
});
