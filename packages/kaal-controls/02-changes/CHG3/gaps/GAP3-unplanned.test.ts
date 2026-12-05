/*---
id: TC603
guid: 5e932fcd-130a-4b62-904f-c8bf25d3f4e2
verifies: [e05bfd50-6dcf-4f5c-ae4f-11c5a869da6d]
---*/
// Change Case: it lives in the Change, verifies the gap on its own fixtures and dies with CHG3.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rmSync } from 'node:fs';
import { world, run, shipped, exitCodeOf } from './support.ts';

test('GAP3 is closed', async () => {
  const w = world({ targetCase: 'RED' });
  const r = run(['check', w.rule, w.report]);
  assert.equal(r.result.outcome, 'FAIL');
  assert.equal(r.result.execution, 'COMPLETED');
  assert.equal(r.status, await exitCodeOf(r.result));
  assert.deepEqual(r.result.detail?.findings?.map((f: any) => [f.kind, f.case]), [['unplanned-red', w.ids.targetCase]]);
});
