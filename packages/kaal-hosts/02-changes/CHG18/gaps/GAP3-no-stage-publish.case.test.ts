/*---
id: TC61
guid: 40558680-39d4-4cd1-9e2b-49941447baf3
verifies: [722de130-7299-499e-b6a4-946528621b9f]
---*/
// Change Case of CHG18: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const index = readFileSync(new URL('13-source/index.ts', root), 'utf8');

test('TC61 verifies GAP3: the public library exports stagePublish', () => {
  assert.match(index, /\bstagePublish\b/);
});
