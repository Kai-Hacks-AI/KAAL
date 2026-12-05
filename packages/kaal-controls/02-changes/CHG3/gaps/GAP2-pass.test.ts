/*---
id: TC602
guid: 9ffbfc2e-c777-4ee7-976b-b556bd47fcce
verifies: [15200602-2f7b-4681-9260-93739aeff53c]
---*/
// Change Case: it lives in the Change, verifies the gap on its own fixtures and dies with CHG3.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rmSync } from 'node:fs';
import { world, run, shipped, exitCodeOf } from './support.ts';

test('GAP2 is closed', async () => {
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
