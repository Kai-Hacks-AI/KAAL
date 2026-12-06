/*---
id: TC1002
guid: f15bb1f3-c568-4e08-9426-f2e8b48ef8ea
verifies: [72656b52-56f8-4688-a54a-d69a22d8f6fa]
---*/
// Change Case: it lives in the Change, verifies the gap on its own fixtures and dies with CHG4.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, check, shipped, exitCodeOf } from './support.ts';

test('GAP2 is closed', async () => {
  const g = world({ stage: 'admission', defectCase: 'GREEN' });
  const gr = check(g);
  assert.equal(gr.result.outcome, 'FAIL');
  assert.equal(gr.status, await exitCodeOf(gr.result));
  assert.deepEqual(gr.result.detail?.findings?.map((f: any) => [f.kind, f.case]), [['not-red', g.ids.defectCase]]);
  const e = world({ stage: 'admission', headList: 'empty' });
  assert.deepEqual(check(e).result.detail?.findings?.map((f: any) => f.kind), ['no-red-case']);
  assert.equal(check(e).result.outcome, 'FAIL');
  for (const extra of [{ otherCase: 'UNKNOWN' as const }, { complete: false }]) {
    const m = world({ stage: 'admission', defectCase: 'GREEN', ...extra });
    assert.equal(check(m).result.outcome, 'FAIL', `a GREEN Defect Case is not masked by ${Object.keys(extra)[0]}`);
  }
});
