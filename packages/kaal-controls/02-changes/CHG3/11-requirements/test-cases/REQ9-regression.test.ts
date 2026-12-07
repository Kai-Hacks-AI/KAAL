/*---
id: TC509
guid: 2f0b090b-9a99-4bf0-bb2c-b9fda3d38c4a
verifies: [6acfccad-6b2e-47d1-a512-bd721c402198]
---*/
// Target Case, RED until the DO delivers the debt engine. Public interface only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, run } from './support.ts';

test('REQ9: regression', () => {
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
