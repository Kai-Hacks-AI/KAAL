/*---
id: T-G7
guid: 65bcb428-2a77-4511-a310-92223902f583
verifies: [a8727486-63df-4e26-95bb-123c37c7d0d3]
---*/
// Change Case of C2: it tests the delta and dies with the Change.
// RED while the gap is open: a target of the gap has no target Case, or a target Case is RED, or a removal check fails (none declared).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gapOpen } from '../../../11-requirements/test-cases/conformance.ts';

test('G7 is closed', () => {
  assert.deepEqual(gapOpen('a8727486-63df-4e26-95bb-123c37c7d0d3'), []);
});
