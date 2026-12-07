/*---
id: TC435
guid: 103ecb8c-0fa1-4b2f-b6b9-7c7270139c27
verifies: [26b9e928-1448-4a14-9c81-3e213ece4c06]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG4.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { builtRoot, run } from '../11-requirements/test-cases/support.ts';

test('GAP19: the delta exists', () => {
  const root = builtRoot();
  assert.ok(root, 'the built package exists');
  assert.equal(run(root, ['verify', 'self']).result.tool, 'kaal-shares verify self');
});
