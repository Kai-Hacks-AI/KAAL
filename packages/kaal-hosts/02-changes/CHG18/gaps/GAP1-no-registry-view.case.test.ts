/*---
id: TC59
guid: 9bf34a76-7a53-49ff-9f0f-01af77c672aa
verifies: [f1d60c12-07d4-4e5f-bf46-d46cc1db1016]
---*/
// Change Case of CHG18: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const index = readFileSync(new URL('13-source/index.ts', root), 'utf8');

test('TC59 verifies GAP1: the public library exports viewPackage', () => {
  assert.match(index, /\bviewPackage\b/);
});
