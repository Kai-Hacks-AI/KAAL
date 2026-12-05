/*---
id: TC503
guid: a91071e2-78af-4dcb-a2e4-26114019faae
verifies: [5251a14c-8814-411f-8d91-1650cf8c791d]
---*/
// Target Case, RED until the DO delivers the planned-RED check. Public interface only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rmSync } from 'node:fs';
import { world, run, shipped, exitCodeOf } from './support.ts';

test('REQ3: unplanned', async () => {
  const w = world({ targetCase: 'RED' });
  const r = run(['check', w.rule, w.report]);
  assert.equal(r.result.outcome, 'FAIL');
  assert.equal(r.result.execution, 'COMPLETED');
  assert.equal(r.status, await exitCodeOf(r.result));
  assert.deepEqual(r.result.detail?.findings?.map((f: any) => [f.kind, f.case]), [['unplanned-red', w.ids.targetCase]]);
  // A failure that is established by itself is not masked by an unrelated UNKNOWN or an incomplete run.
  for (const extra of [{ blockCase: 'UNKNOWN' as const }, { complete: false }]) {
    const m = world({ targetCase: 'RED', ...extra });
    const mr = run(['check', m.rule, m.report]);
    assert.equal(mr.result.outcome, 'FAIL', `an unplanned RED is not masked by ${Object.keys(extra)[0]}`);
    assert.deepEqual(mr.result.detail?.findings?.map((f: any) => f.kind), ['unplanned-red']);
  }
});
