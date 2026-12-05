/*---
id: TC206
guid: 976d3b13-c16c-44c0-82b6-d3ee99366668
verifies: [24af8367-3963-49e8-96ff-28ae26cff392]
---*/
// Change Case: it lives in the Change, verifies the gap on its own fixture and dies with CHG1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { check, exitCodeOf } from './support.ts';

test('GAP6 is closed', async () => {
  const a = check(['g1'], { cases: { g1: 'GREEN' }, execution: { g1: 'succeeded' }, complete: true });
  const b = check(['g1'], { cases: { g1: 'GREEN' }, execution: { g1: 'succeeded' }, complete: true }, { GITHUB_HEAD_REF: 'x' });
  assert.equal(a.result.outcome, 'PASS');
  assert.equal(b.result.outcome, 'PASS');
  assert.equal(a.status, await exitCodeOf(a.result));
  assert.equal(b.status, await exitCodeOf(b.result));
});
