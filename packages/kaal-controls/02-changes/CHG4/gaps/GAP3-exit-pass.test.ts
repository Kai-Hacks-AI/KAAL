/*---
id: TC1003
guid: 4f6f2fcc-4bbb-458f-ab32-0116a1d2efa6
verifies: [8ac44974-67a6-4130-b91c-2eb98220af6a]
---*/
// Change Case: it lives in the Change, verifies the gap on its own fixtures and dies with CHG4.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, check, shipped, exitCodeOf } from './support.ts';

test('GAP3 is closed', async () => {
  const w = world({ stage: 'exit' });
  const r = check(w);
  assert.equal(r.result.outcome, 'PASS');
  assert.equal(r.result.execution, 'COMPLETED');
  assert.equal(r.status, await exitCodeOf(r.result));
  assert.deepEqual(r.result.detail?.cases?.map((c: any) => [c.case, c.state]), [[w.ids.defectCase, 'GREEN']]);
});
