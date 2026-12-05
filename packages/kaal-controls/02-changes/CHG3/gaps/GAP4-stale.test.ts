/*---
id: TC604
guid: 5ad78437-e18b-4146-8303-e6494458dbb6
verifies: [c3ae3505-01b2-4bf4-8593-daf07c63f9ea]
---*/
// Change Case: it lives in the Change, verifies the gap on its own fixtures and dies with CHG3.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rmSync } from 'node:fs';
import { world, run, shipped, exitCodeOf } from './support.ts';

test('GAP4 is closed', async () => {
  const w = world({ gapCase: 'GREEN' });
  const r = run(['check', w.rule, w.report]);
  assert.equal(r.result.outcome, 'FAIL');
  assert.equal(r.status, await exitCodeOf(r.result));
  assert.deepEqual(r.result.detail?.findings?.map((f: any) => [f.kind, f.case]), [['stale', w.ids.gapCase]]);
  const t = world({ targetCase: 'GREEN', targeted: true });
  assert.deepEqual(run(['check', t.rule, t.report]).result.detail?.findings?.map((f: any) => [f.kind, f.case]), [['stale', t.ids.targetCase]], 'a Case of a named target that is GREEN is stale too');
});
