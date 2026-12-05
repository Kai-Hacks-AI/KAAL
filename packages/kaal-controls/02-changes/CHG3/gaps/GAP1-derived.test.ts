/*---
id: TC601
guid: 22759886-9972-4597-a5d6-73471c6ddfe0
verifies: [5c0121bd-f1c8-47cf-a578-507eb4bf3a01]
---*/
// Change Case: it lives in the Change, verifies the gap on its own fixtures and dies with CHG3.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rmSync } from 'node:fs';
import { world, run, shipped, exitCodeOf } from './support.ts';

test('GAP1 is closed', async () => {
  const w = world({ targetCase: 'RED', targeted: true });
  const open = run(['check', w.rule, w.report]);
  assert.equal(open.result.outcome, 'PASS', 'RED gap, block and targeted Cases of the open Change are planned');
  assert.ok(open.result.detail?.planned?.includes(w.ids.targetCase), 'a Case of a target the open gap names is planned');
  const untargeted = world({ targetCase: 'RED' });
  assert.equal(run(['check', untargeted.rule, untargeted.report]).result.outcome, 'FAIL', 'a RED Case of a target no open gap names is unplanned');
  rmSync(w.change, { recursive: true });
  const closed = run(['check', w.rule, w.report]);
  assert.equal(closed.result.outcome, 'FAIL', 'without the open Change the same RED is unplanned');
  assert.ok(closed.result.detail?.findings?.some((f: any) => f.kind === 'unplanned-red' && f.case === w.ids.gapCase), 'the finding names the Case');
});
