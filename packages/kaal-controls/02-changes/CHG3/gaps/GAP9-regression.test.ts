/*---
id: TC609
guid: b9583c58-97c6-4bc5-89b7-23859386ad6f
verifies: [0420c99b-b81a-4596-80be-d609fe418cea]
---*/
// Change Case: it lives in the Change, verifies the gap on its own fixtures and dies with CHG3.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, run } from './support.ts';

test('GAP9 is closed', () => {
  const w = world({ debtCase: 'RED', extra: (i) => ({ release: '0.0.2', regression: [{ case: i.debtCase, release: '0.0.2' }] }) });
  const r = run(['detect', 'debt', w.rule, w.report]);
  assert.equal(r.result.outcome, 'PASS', 'a RED Case that regression names for this release is allowed');
  assert.deepEqual(r.result.detail?.kinds?.regression, [w.ids.debtCase]);
  const old = world({ debtCase: 'RED', extra: (i) => ({ release: '0.0.2', regression: [{ case: i.debtCase, release: '0.0.1' }] }) });
  assert.deepEqual(run(['detect', 'debt', old.rule, old.report]).result.detail?.findings?.map((f: any) => f.kind), ['unrecorded-red'], 'an entry of an earlier release no longer applies');
  const g = world({ debtCase: 'GREEN', extra: (i) => ({ release: '0.0.2', regression: [{ case: i.debtCase, release: '0.0.2' }] }) });
  assert.deepEqual(run(['detect', 'debt', g.rule, g.report]).result.detail?.findings?.map((f: any) => f.kind), ['stale']);
  const b = world({ debtCase: 'RED', extra: (i) => ({ release: '0.0.2', regression: [{ case: i.debtCase }] }) });
  assert.equal(run(['detect', 'debt', b.rule, b.report]).result.outcome, 'UNKNOWN', 'an entry without its release is UNKNOWN');
});
