/*---
id: TC501
guid: 3a25faef-cfb5-4363-841a-f7a7a488166b
verifies: [5c25d821-b4a1-44dd-bb0a-2c3fa19e314b]
---*/
// Target Case, RED until the DO delivers the planned-RED check. Public interface only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, run } from './support.ts';

test('REQ1: supplied', async () => {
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
