/*---
id: TC204
guid: 2d8346b1-1bbc-4853-9ca6-ca9e86fbc681
verifies: [493bbf3f-b6e5-4eee-b1bd-c619839b623e]
---*/
// Change Case: it lives in the Change, verifies the gap on its own fixture and dies with CHG1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { check } from './support.ts';

test('GAP4 is closed', () => {
  const r = check(['g1'], { cases: { g1: 'GREEN' }, execution: { g1: 'succeeded' }, complete: true });
  assert.equal(r.last.schema, 'kaal-shares/result@1');
  assert.equal(r.last.tool, 'kaal-controls');
});
