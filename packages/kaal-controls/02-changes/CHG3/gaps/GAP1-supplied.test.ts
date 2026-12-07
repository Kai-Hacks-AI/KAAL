/*---
id: TC601
guid: 22759886-9972-4597-a5d6-73471c6ddfe0
verifies: [5c0121bd-f1c8-47cf-a578-507eb4bf3a01]
---*/
// Change Case: it lives in the Change, verifies the gap on its own fixtures and dies with CHG3.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, run, shipped, exitCodeOf } from './support.ts';

test('GAP1 is closed', async () => {
  const w = world({ targetCase: 'RED', targeted: true });
  const listed = run(['check', 'debt', w.rule, w.report]);
  assert.equal(listed.result.outcome, 'PASS', 'a RED Case that the supplied list names is planned');
  assert.equal(listed.result.detail?.kind, 'planned');
  assert.deepEqual([...(listed.result.detail?.planned ?? [])].sort(), [w.ids.blockCase, w.ids.gapCase, w.ids.targetCase].sort(), 'the supplied Cases are the planned ones');
  const unlisted = world({ targetCase: 'RED' });
  const ur = run(['check', 'debt', unlisted.rule, unlisted.report]);
  assert.equal(ur.result.outcome, 'FAIL', 'a RED Case that the supplied list does not name is unrecorded');
  assert.ok(ur.result.detail?.findings?.some((f: any) => f.kind === 'unrecorded-red' && f.case === unlisted.ids.targetCase), 'the finding names the Case');
});
  const open = run(['check', 'debt', w.rule, w.report]);
  assert.equal(open.result.outcome, 'PASS', 'RED gap, block and targeted Cases of the open Change are planned');
  assert.ok(open.result.detail?.planned?.includes(w.ids.targetCase), 'a Case of a target the open gap names is planned');
  const untargeted = world({ targetCase: 'RED' });
  assert.equal(run(['check', 'debt', untargeted.rule, untargeted.report]).result.outcome, 'FAIL', 'a RED Case of a target no open gap names is unplanned');
  rmSync(w.change, { recursive: true });
  const closed = run(['check', 'debt', w.rule, w.report]);
  assert.equal(closed.result.outcome, 'FAIL', 'without the open Change the same RED is unplanned');
  assert.ok(closed.result.detail?.findings?.some((f: any) => f.kind === 'unrecorded-red' && f.case === w.ids.gapCase), 'the finding names the Case');
});
