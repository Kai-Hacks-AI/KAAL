/*---
id: TC73
guid: 798c0469-44c1-4b9c-814c-498b70478976
verifies: [0566dacd-346d-4628-b3d1-fd54f67e0d5b]
---*/
// Change Case of CHG20: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const index = readFileSync(new URL('13-source/index.ts', root), 'utf8');

test('TC73 verifies GAP8: the public library exports extractArchive', () => {
  assert.match(index, /\bextractArchive\b/);
});
