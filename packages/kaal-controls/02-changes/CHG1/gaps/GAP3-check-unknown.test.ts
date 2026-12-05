/*---
id: TC203
guid: 9b860f15-3792-47ea-9e10-94359be31eaf
verifies: [eb2d56f3-ff33-40e7-b704-344cbbd0e565]
---*/
// Change Case: it lives in the Change, verifies the gap on its own fixture and dies with CHG1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { check } from './support.ts';

test('GAP3 is closed', () => {
  assert.equal(check(['g1'], { cases: { g1: 'GREEN' }, execution: { g1: 'succeeded' }, complete: false }).status, 2);
  assert.equal(check(['g1'], { cases: {}, execution: {}, complete: true }).status, 2);
});
