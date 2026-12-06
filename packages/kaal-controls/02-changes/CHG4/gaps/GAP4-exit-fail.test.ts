/*---
id: TC1004
guid: e093c06a-cf4c-470b-b701-bb81b34ea926
verifies: [21cd4e4a-9740-4b1a-bcda-db66d582ee2a]
---*/
// Change Case: it lives in the Change, verifies the gap on its own fixtures and dies with CHG4.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, check, shipped, exitCodeOf } from './support.ts';

test('GAP4 is closed', async () => {
  const red = world({ stage: 'exit', defectCase: 'RED' });
  const rr = check(red);
  assert.equal(rr.result.outcome, 'FAIL');
  assert.equal(rr.status, await exitCodeOf(rr.result));
  assert.deepEqual(rr.result.detail?.findings?.map((f: any) => [f.kind, f.case]), [['still-red', red.ids.defectCase]]);
  const kept = world({ stage: 'exit', listed: true });
  assert.deepEqual(check(kept).result.detail?.findings?.map((f: any) => [f.kind, f.case]), [['still-listed', kept.ids.defectCase]]);
  assert.equal(check(kept).result.outcome, 'FAIL');
  for (const extra of [{ otherCase: 'UNKNOWN' as const }, { complete: false }]) {
    const m = world({ stage: 'exit', defectCase: 'RED', ...extra });
    assert.equal(check(m).result.outcome, 'FAIL', `a RED Defect Case is not masked by ${Object.keys(extra)[0]}`);
  }
});
