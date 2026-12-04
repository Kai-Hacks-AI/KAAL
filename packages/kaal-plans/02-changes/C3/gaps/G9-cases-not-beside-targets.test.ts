/*---
id: T-G9
guid: 05a3316a-d414-4c4e-a806-6872b6f4bf84
verifies: [d7108a94-1b33-4d63-9392-019dc3fff5de]
---*/
// Change Case of C3: it tests the delta and dies with the Change.
// RED while the gap is open: a target of the gap has no target Case, or a target Case is RED.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gapOpen } from '../../../11-requirements/test-cases/conformance.ts';

test('G9 is closed', () => {
  assert.deepEqual(gapOpen('d7108a94-1b33-4d63-9392-019dc3fff5de'), []);
});
