/*---
id: TC66
guid: b9b8f2f8-0f1b-4ca1-9a01-6559064cd06b
verifies: [80ac07e5-521a-4d77-8b34-de349d13f3e8]
---*/
// Change Case of CHG20: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const index = readFileSync(new URL('13-source/index.ts', root), 'utf8');

test('TC66 verifies GAP1: the public library exports runArgv', () => {
  assert.match(index, /\brunArgv\b/);
});
