/*---
id: TC26
guid: ec6e41a6-ff63-43f4-b04e-7022be8c25a4
verifies: [33bb9749-2eb2-4018-9858-7014baffe8f4]
---*/
// Change Case of CHG5: it tests the delta and dies with the Change.
// RED while the gap is open.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gapOpen } from '../../../11-requirements/conformance.ts';

test('GAP1 is closed', () => {
  assert.deepEqual(gapOpen('33bb9749-2eb2-4018-9858-7014baffe8f4'), []);
});
