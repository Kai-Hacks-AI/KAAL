/*---
id: TC50
guid: 1e0f07bc-e2f8-48e2-9628-c600e9cff918
verifies: [97024ba4-1ff0-47b8-b410-3a7b7ebc8072]
---*/
// Change Case of CHG14: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const pkg = JSON.parse(readFileSync(new URL('../../../package.json', import.meta.url), 'utf8'));

test('TC50 verifies GAP2: the test script is plain node --test', () => {
  assert.equal(pkg.scripts?.test, 'node --test');
});
