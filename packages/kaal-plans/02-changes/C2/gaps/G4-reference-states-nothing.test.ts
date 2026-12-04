/*---
id: T-G4
guid: 4b4c3420-5495-44e4-86a7-93d4141fe612
verifies: [40eb35e9-3de2-4453-a437-0a831dfb38a5]
---*/
// Change Case of C2: it tests the delta and dies with the Change.
// RED while the gap is open: a target of the gap has no target Case, or a target Case is RED, or a removal check fails (none declared).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gapOpen } from '../../../11-requirements/test-cases/conformance.ts';

test('G4 is closed', () => {
  assert.deepEqual(gapOpen('40eb35e9-3de2-4453-a437-0a831dfb38a5'), []);
});
