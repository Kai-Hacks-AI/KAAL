/*---
id: TC69
guid: 9cda4941-d712-46ba-a7d0-b96e9cef8d6f
verifies: [85221b93-cb3c-431b-a6be-e639f03d00f6]
---*/
// Change Case of CHG20: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const index = readFileSync(new URL('13-source/index.ts', root), 'utf8');

test('TC69 verifies GAP4: the public library exports moveEntry', () => {
  assert.match(index, /\bmoveEntry\b/);
});
