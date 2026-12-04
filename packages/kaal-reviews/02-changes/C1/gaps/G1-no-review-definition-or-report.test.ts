/*---
id: TC8
guid: 2359132f-8abf-4218-b54c-83a2d5810f0b
verifies: [22193eb3-6d43-42d5-a0f8-c5a63868e1ae]
---*/
// Change Case of C1: it tests the delta and dies with the Change. RED while any target Case for the gap's targets is RED or a target has no Case.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { openGap } from './gap-evidence.ts';

test('G1: the gap is closed', () => {
  assert.deepEqual(openGap(join(import.meta.dirname, 'G1-no-review-definition-or-report.md')), []);
});
