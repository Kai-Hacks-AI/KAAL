/*---
id: T-G3
guid: 770aa8a3-b673-4f80-8df6-0bfe1ac955e8
verifies: [ad015fdf-2be2-4b16-ab5f-7c46ef964e02]
---*/
// Change Case of C1: it tests the delta and dies with the Change. RED while any target Case for the gap's targets is RED or a target has no Case.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { openGap } from './gap-evidence.ts';

test('G3: the gap is closed', () => {
  assert.deepEqual(openGap(join(import.meta.dirname, 'G3-skill-not-evaluated.md')), []);
});
