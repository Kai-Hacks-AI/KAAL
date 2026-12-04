/*---
id: T-G4
guid: 64a6fd73-6e30-4f5b-bb56-9e53b64a2f78
verifies: [8f6d0343-3fbb-4603-ba80-2d5ba49ffad8]
---*/
// Change Case of C2: it tests the delta and dies with the Change. RED while any target Case for the gap's targets is RED or a target has no Case.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { openGap } from './gap-evidence.ts';

test('G4: the gap is closed', () => {
  assert.deepEqual(openGap(join(import.meta.dirname, 'G4-no-container-reference.md')), []);
});
