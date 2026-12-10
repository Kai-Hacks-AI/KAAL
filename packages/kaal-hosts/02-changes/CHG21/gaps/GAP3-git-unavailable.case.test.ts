/*---
id: TC77
guid: 082e1edd-70e4-4445-bf00-56b0deed3d52
verifies: [955b4a8d-63a6-431c-8cd3-f9bc59f80fb2]
---*/
// Change Case of CHG21: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const index = readFileSync(new URL('13-source/index.ts', root), 'utf8');

test('TC77 verifies GAP3: the public library exports GitUnavailable', () => {
  assert.match(index, /\bGitUnavailable\b/);
});
