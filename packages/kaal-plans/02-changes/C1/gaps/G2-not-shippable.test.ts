/*---
id: T-G2
guid: 7a610af5-26cf-4c4a-b5c8-459c36bc9b4b
verifies: [19280481-e839-419f-afda-c174fb8aca5b]
---*/
// Change Case of C1: it tests the delta and dies with the Change.
// RED while the gap is open: a target of the gap has no target Case, or a target Case is RED, or a removal check fails (none declared).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gapOpen } from '../../../11-requirements/test-cases/conformance.ts';

test('G2 is closed', () => {
  assert.deepEqual(gapOpen('19280481-e839-419f-afda-c174fb8aca5b'), []);
});
