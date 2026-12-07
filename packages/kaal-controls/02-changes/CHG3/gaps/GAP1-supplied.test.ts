/*---
id: TC601
guid: 22759886-9972-4597-a5d6-73471c6ddfe0
verifies: [5c0121bd-f1c8-47cf-a578-507eb4bf3a01]
---*/
// Change Case: it lives in the Change, verifies the gap on its own fixtures and dies with CHG3.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, run } from './support.ts';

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
