/*---
id: TC904
guid: f74b1b45-f2dd-4ca6-886d-fdd9747439f3
verifies: [bcf9a935-bc3b-4b88-bc94-7fd2e28d4c38]
---*/
// Target Case, RED until the DO delivers the hotfix check. Public interface only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, check, shipped, exitCodeOf } from './support.ts';

test('REQ4: exit-fail', async () => {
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
