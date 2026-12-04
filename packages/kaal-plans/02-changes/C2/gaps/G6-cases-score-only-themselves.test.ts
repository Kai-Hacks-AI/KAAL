/*---
id: T-G6
guid: 3a9f70d8-0c20-4160-b768-9e8917698c03
verifies: [d794115c-bc46-4974-9d43-4241ae858dda]
---*/
// Change Case of C2: it tests the delta and dies with the Change.
// RED while the gap is open: a target of the gap has no target Case, or a target Case is RED, or a removal check fails (none declared).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gapOpen } from '../../../11-requirements/test-cases/conformance.ts';

test('G6 is closed', () => {
  assert.deepEqual(gapOpen('d794115c-bc46-4974-9d43-4241ae858dda'), []);
});
