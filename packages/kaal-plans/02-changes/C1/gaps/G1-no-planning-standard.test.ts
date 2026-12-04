/*---
id: T-G1
guid: 85ee17b5-861b-4be5-a9f9-d8933dcb2141
verifies: [f11abba6-d6f5-4f30-8e50-87a312c81a9d]
---*/
// Change Case of C1: it tests the delta and dies with the Change.
// RED while the gap is open: a target of the gap has no target Case, or a target Case is RED, or a removal check fails (none declared).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gapOpen } from '../../../11-requirements/test-cases/conformance.ts';

test('G1 is closed', () => {
  assert.deepEqual(gapOpen('f11abba6-d6f5-4f30-8e50-87a312c81a9d'), []);
});
