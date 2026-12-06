/*---
id: TC903
guid: 3e0ff587-5e71-438a-af56-2d758a1b4f3e
verifies: [2d3f9a92-dfb6-4f62-b8a5-28c61d6ab2c3]
---*/
// Target Case, RED until the DO delivers the hotfix check. Public interface only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, check, shipped, exitCodeOf } from './support.ts';

test('REQ3: exit-pass', async () => {
  const w = world({ stage: 'exit' });
  const r = check(w);
  assert.equal(r.result.outcome, 'PASS');
  assert.equal(r.result.execution, 'COMPLETED');
  assert.equal(r.status, await exitCodeOf(r.result));
  assert.deepEqual(r.result.detail?.cases?.map((c: any) => [c.case, c.state]), [[w.ids.defectCase, 'GREEN']]);
});
