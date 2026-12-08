/*---
id: TC416
guid: 7c1b6e0a-3d52-4e8f-9a41-2b5f0c8d6e17
verifies: [2daf8cc5-3548-477b-993d-a9d36eb1a7ff]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG4.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { manifest } from '../11-requirements/test-cases/support.ts';

test('GAP14: the delta exists', () => {
  assert.equal(typeof manifest().exports?.['.']?.types, 'string', 'exports names a types entry');
});
