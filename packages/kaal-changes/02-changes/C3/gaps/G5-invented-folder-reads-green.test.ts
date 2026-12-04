/*---
id: T-G5
guid: a944735d-4692-49ee-80bf-58cc6d933edb
verifies: [39b00946-82d8-48f4-bfbb-0cf625ad9f49]
---*/
// Change Case of C3: it tests the delta and dies with the Change. RED while any target Case for the gap's targets is RED or a target has no Case.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { openGap } from './gap-evidence.ts';

test('G5: the gap is closed', () => {
  assert.deepEqual(openGap(join(import.meta.dirname, 'G5-invented-folder-reads-green.md')), []);
});
