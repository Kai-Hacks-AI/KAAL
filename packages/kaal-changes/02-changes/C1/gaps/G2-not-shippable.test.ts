/*---
id: T-G2
guid: 857d4115-86f7-4798-b695-bb98efea6b7a
verifies: [635b40e1-2aec-48f0-bea4-dd9c193d64fd]
---*/
// Change Case of C1: it tests the delta and dies with the Change. RED while any target Case for the gap's targets is RED or a target has no Case.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { openGap } from './gap-evidence.ts';

test('G2: the gap is closed', () => {
  assert.deepEqual(openGap(join(import.meta.dirname, 'G2-not-shippable.md')), []);
});
