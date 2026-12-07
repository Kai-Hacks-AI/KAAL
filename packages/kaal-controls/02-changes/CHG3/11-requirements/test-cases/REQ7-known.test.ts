/*---
id: TC507
guid: 4737b305-d4c9-43cc-bd43-6e6e1c3b7391
verifies: [9d335bdb-104a-4a7d-bb45-2ce1a4667908]
---*/
// Target Case, RED until the DO delivers the debt engine. Public interface only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, run } from './support.ts';

test('REQ7: known', () => {
  const w = world({ debtCase: 'RED', extra: (i) => ({ known: [{ case: i.debtCase, defect: 'BUG2' }] }) });
  const r = run(['detect', 'debt', w.rule, w.report]);
  assert.equal(r.result.outcome, 'PASS', 'a RED Case that known names is allowed');
  assert.deepEqual(r.result.detail?.kinds?.known, [w.ids.debtCase]);
  const u = world({ debtCase: 'RED' });
  assert.deepEqual(run(['detect', 'debt', u.rule, u.report]).result.detail?.findings?.map((f: any) => f.kind), ['unrecorded-red'], 'the same RED undeclared fails');
  for (const phase of ['plan', 'do']) {
    const g = world({ debtCase: 'GREEN', phase, extra: (i) => ({ known: [{ case: i.debtCase, defect: 'BUG2' }] }) });
    const gr = run(['detect', 'debt', g.rule, g.report]);
    assert.equal(gr.result.outcome, 'FAIL', `a repaid known debt is stale in the ${phase} phase`);
    assert.deepEqual(gr.result.detail?.findings?.map((f: any) => [f.kind, f.case]), [['stale', g.ids.debtCase]]);
  }
  const b = world({ debtCase: 'RED', extra: (i) => ({ known: [{ case: i.debtCase }] }) });
  assert.equal(run(['detect', 'debt', b.rule, b.report]).result.outcome, 'UNKNOWN', 'an entry without its Defect is UNKNOWN');
});
