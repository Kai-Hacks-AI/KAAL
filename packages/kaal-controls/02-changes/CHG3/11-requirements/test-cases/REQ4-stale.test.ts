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

test('REQ4: stale', async () => {
  const w = world({ gapCase: 'GREEN' });
  const r = run(['check', w.rule, w.report]);
  assert.equal(r.result.outcome, 'FAIL');
  assert.equal(r.status, await exitCodeOf(r.result));
  assert.deepEqual(r.result.detail?.findings?.map((f: any) => [f.kind, f.case]), [['stale', w.ids.gapCase]]);
  const t = world({ targetCase: 'GREEN', targeted: true });
  assert.deepEqual(run(['check', t.rule, t.report]).result.detail?.findings?.map((f: any) => [f.kind, f.case]), [['stale', t.ids.targetCase]], 'a Case of a named target that is GREEN is stale too');
});
