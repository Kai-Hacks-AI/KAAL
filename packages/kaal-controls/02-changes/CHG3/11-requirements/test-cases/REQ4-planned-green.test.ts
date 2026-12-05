/*---
id: TC504
guid: cc6f434f-6fdb-42fd-a8e9-0ae57251cc52
verifies: [631d1a17-b168-4980-805c-89476ff5437f]
---*/
// Target Case, RED until the DO delivers the planned-RED check. Public interface only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rmSync } from 'node:fs';
import { world, run, shipped, exitCodeOf } from './support.ts';

test('REQ4: planned-green', async () => {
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
