/*---
id: T-G3
guid: a368a634-63a4-4435-8180-ed9f9ca02db5
verifies: [f6cde729-33cb-4ea1-ab1c-491941284b6e]
---*/
// Change Case of C1: it tests the delta and dies with the Change.
// RED while the gap is open: a target of the gap has no target Case, or a target Case is RED, or a removal check fails (none declared).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gapOpen } from '../../../11-requirements/test-cases/conformance.ts';

test('G3 is closed', () => {
  assert.deepEqual(gapOpen('f6cde729-33cb-4ea1-ab1c-491941284b6e'), []);
});
