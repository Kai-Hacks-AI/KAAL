/*---
id: TC76
guid: f1a22499-4256-40bd-991e-42f405629103
verifies: [d3ae8472-d58a-474b-bd04-0267eace558a]
---*/
// Change Case of CHG21: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const index = readFileSync(new URL('13-source/index.ts', root), 'utf8');

test('TC76 verifies GAP2: the public library exports gitExport', () => {
  assert.match(index, /\bgitExport\b/);
});
