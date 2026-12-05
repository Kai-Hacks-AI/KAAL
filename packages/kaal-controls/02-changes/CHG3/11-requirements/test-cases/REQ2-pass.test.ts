/*---
id: TC502
guid: dd816e4c-c52a-4760-bf69-058e047bd91f
verifies: [6493a5c6-e3ce-4485-91ff-4d5da901e632]
---*/
// Target Case, RED until the DO delivers the planned-RED check. Public interface only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rmSync } from 'node:fs';
import { world, run, shipped, exitCodeOf } from './support.ts';

test('REQ2: pass', async () => {
  const w = world();
  const r = run(['check', w.rule, w.report]);
  assert.equal(r.result.outcome, 'PASS');
  assert.equal(r.result.execution, 'COMPLETED');
  assert.equal(r.status, await exitCodeOf(r.result));
  assert.deepEqual([...(r.result.detail?.planned ?? [])].sort(), [w.ids.blockCase, w.ids.gapCase].sort(), 'the planned Cases are reported');
  // During the DO a planned Case that turned GREEN is progress, not a finding.
  const d = world({ gapCase: 'GREEN', phase: 'do' });
  const dr = run(['check', d.rule, d.report]);
  assert.equal(dr.result.outcome, 'PASS', 'planned RED turning GREEN during the DO is progress');
  assert.deepEqual(dr.result.detail?.findings, []);
});
