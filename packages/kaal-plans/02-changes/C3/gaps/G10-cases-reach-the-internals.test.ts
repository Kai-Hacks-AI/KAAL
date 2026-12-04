/*---
id: T-G10
guid: e64c8c2c-5d0a-4e57-be20-3fcab9604622
verifies: [01c129f7-5be1-45b7-b6d9-803129830520]
---*/
// Change Case of C3: it tests the delta and dies with the Change.
// RED while the gap is open: a target of the gap has no target Case, or a target Case is RED.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gapOpen } from '../../../11-requirements/test-cases/conformance.ts';

test('G10 is closed', () => {
  assert.deepEqual(gapOpen('01c129f7-5be1-45b7-b6d9-803129830520'), []);
});
