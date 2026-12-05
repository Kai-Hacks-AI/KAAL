/*---
id: TC203
guid: 9b860f15-3792-47ea-9e10-94359be31eaf
verifies: [eb2d56f3-ff33-40e7-b704-344cbbd0e565]
---*/
// Change Case: it lives in the Change, verifies the gap on its own fixture and dies with CHG1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { check, exitCodeOf } from './support.ts';

test('GAP3 is closed', async () => {
  { const r = check(['g1'], { cases: { g1: 'GREEN' }, execution: { g1: 'succeeded' }, complete: false });
    assert.equal(r.result.outcome, 'UNKNOWN');
    assert.equal(r.status, await exitCodeOf(r.result)); }
  { const r = check(['g1'], { cases: {}, execution: {}, complete: true });
    assert.equal(r.result.outcome, 'UNKNOWN');
    assert.equal(r.status, await exitCodeOf(r.result)); }
});
