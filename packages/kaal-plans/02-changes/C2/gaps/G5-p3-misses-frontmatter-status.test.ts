/*---
id: T-G5
guid: 8a60045c-fb34-494d-9df3-acb1c6ef67ab
verifies: [cbc30f9f-4302-43b8-8b60-0163aa24c3df]
---*/
// Change Case of C2: it tests the delta and dies with the Change.
// RED while the gap is open: a target of the gap has no target Case, or a target Case is RED, or a removal check fails (none declared).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gapOpen } from '../../../11-requirements/test-cases/conformance.ts';

test('G5 is closed', () => {
  assert.deepEqual(gapOpen('cbc30f9f-4302-43b8-8b60-0163aa24c3df'), []);
});
