/*---
id: TC901
guid: 57742d9c-d6d6-4983-8066-22fe63220394
verifies: [7b3dfec1-4e9a-4db1-b0d8-07dc09d3e3e3]
---*/
// Target Case, RED until the DO delivers the hotfix check. Public interface only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, check, shipped, exitCodeOf } from './support.ts';

test('REQ1: admission-pass', async () => {
  const w = world({ stage: 'admission' });
  const r = check(w);
  assert.equal(r.result.outcome, 'PASS');
  assert.equal(r.result.execution, 'COMPLETED');
  assert.equal(r.status, await exitCodeOf(r.result));
  assert.deepEqual(r.result.detail?.cases?.map((c: any) => [c.case, c.state]), [[w.ids.defectCase, 'RED']], 'the Defect\'s Case is reported'); 
});
