/*---
id: T-G8
guid: 1fd691a4-f787-4659-9953-8dedb0309d97
verifies: [9eb9585c-d96d-4709-aae6-a20f3cef245f]
---*/
// Change Case of C3: it tests the delta and dies with the Change.
// RED while the gap is open: a target of the gap has no target Case, or a target Case is RED.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gapOpen } from '../../../11-requirements/test-cases/conformance.ts';

test('G8 is closed', () => {
  assert.deepEqual(gapOpen('9eb9585c-d96d-4709-aae6-a20f3cef245f'), []);
});
