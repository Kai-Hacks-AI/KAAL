/*---
id: TC78
guid: c71005a8-3422-4237-b801-03d8cfd1460d
verifies: [c72b6e18-0bd1-4660-90f5-29728ee66e9a]
---*/
// Change Case of CHG18: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const index = readFileSync(new URL('13-source/index.ts', root), 'utf8');

test('TC78 verifies GAP4: the public library exports npmPack', () => {
  assert.match(index, /\bnpmPack\b/);
});
