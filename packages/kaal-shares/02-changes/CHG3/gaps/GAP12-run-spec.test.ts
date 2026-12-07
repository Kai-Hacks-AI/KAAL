/*---
id: TC412
guid: 8be1d98a-7702-492c-be56-4843db12d49e
verifies: [0ce400b6-87dd-4dd7-8f81-f46adf6f3a26]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG3.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runSpecs } from '../11-requirements/test-cases/support.ts';

test('GAP12: the delta exists', () => {
  assert.ok(runSpecs().length > 0, 'a run-spec.json is recorded');
});
