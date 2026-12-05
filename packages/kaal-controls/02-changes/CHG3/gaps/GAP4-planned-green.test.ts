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
  // At PLAN validation a named gap whose verifying Case is GREEN means the gap is invalid or the Case inadequate: refine before the DO.
  const w = world({ gapCase: 'GREEN' });
  const r = run(['check', w.rule, w.report]);
  assert.equal(r.result.outcome, 'FAIL');
  assert.equal(r.status, await exitCodeOf(r.result));
  assert.deepEqual(r.result.detail?.findings?.map((f: any) => [f.kind, f.case]), [['planned-green', w.ids.gapCase]]);
  const t = world({ targetCase: 'GREEN', targeted: true });
  assert.deepEqual(run(['check', t.rule, t.report]).result.detail?.findings?.map((f: any) => [f.kind, f.case]), [['planned-green', t.ids.targetCase]], 'a GREEN Case of a target a gap names is the same finding');
  // During the DO the same GREEN is progress.
  const d = world({ gapCase: 'GREEN', phase: 'do' });
  assert.equal(run(['check', d.rule, d.report]).result.outcome, 'PASS');
});
