/*---
id: TC1001
guid: 761f15d5-13ad-4373-a463-03bcbcda7a23
verifies: [8dda2140-972f-4e9b-ae52-1c8454c366d3]
---*/
// Change Case: it lives in the Change, verifies the gap on its own fixtures and dies with CHG4.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, check, shipped, exitCodeOf } from './support.ts';

test('GAP1 is closed', async () => {
  const w = world({ stage: 'admission' });
  const r = check(w);
  assert.equal(r.result.outcome, 'PASS');
  assert.equal(r.result.execution, 'COMPLETED');
  assert.equal(r.status, await exitCodeOf(r.result));
  assert.deepEqual(r.result.detail?.cases?.map((c: any) => [c.case, c.state]), [[w.ids.defectCase, 'RED']], 'the Defect\'s Case is reported'); 
});
