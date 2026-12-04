/*---
id: TC10
guid: cbfbdb84-77dc-4425-b886-dcb3fe1fa855
verifies: [9a6ebba1-0066-44da-8f32-c6b40ecc61ca]
---*/
// Change Case of C1: it tests the delta and dies with the Change. RED while any target Case for the gap's targets is RED or a target has no Case.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { openGap } from './gap-evidence.ts';

test('G3: the gap is closed', () => {
  assert.deepEqual(openGap(join(import.meta.dirname, 'G3-no-selectable-arms.md')), []);
});
