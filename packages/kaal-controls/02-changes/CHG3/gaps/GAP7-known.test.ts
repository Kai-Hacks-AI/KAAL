/*---
id: TC607
guid: dcc86d60-90dc-4f77-b637-0082d7da5b33
verifies: [fdbde777-145b-44e4-a8d6-c7769ad2d558]
---*/
// Change Case: it lives in the Change, verifies the gap on its own fixtures and dies with CHG3.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, run } from './support.ts';

test('GAP7 is closed', () => {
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
