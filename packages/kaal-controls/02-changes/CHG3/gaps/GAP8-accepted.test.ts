/*---
id: TC608
guid: 769edfe0-3271-4967-adf4-b641141e930f
verifies: [628edaec-5f5a-4a55-8a6f-b7e5f9f88263]
---*/
// Change Case: it lives in the Change, verifies the gap on its own fixtures and dies with CHG3.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, run } from './support.ts';

test('GAP8 is closed', () => {
  const ok = (i: Record<string, string>) => ({ accepted: [{ case: i.debtCase, owner: 'Owner', exit: 'the Defect closes' }], ceiling: [i.debtCase] });
  const w = world({ debtCase: 'RED', extra: ok });
  const r = run(['detect', 'debt', w.rule, w.report]);
  assert.equal(r.result.outcome, 'PASS', 'a RED Case that accepted names is allowed');
  assert.deepEqual(r.result.detail?.kinds?.accepted, [w.ids.debtCase]);
  const grown = world({ debtCase: 'RED', extra: (i) => ({ accepted: [{ case: i.debtCase, owner: 'Owner', exit: 'later' }], ceiling: [] }) });
  const gr = run(['detect', 'debt', grown.rule, grown.report]);
  assert.equal(gr.result.outcome, 'FAIL', 'accepted debt only shrinks');
  assert.deepEqual(gr.result.detail?.findings?.map((f: any) => [f.kind, f.case]), [['grown', grown.ids.debtCase]]);
  const g = world({ debtCase: 'GREEN', extra: ok });
  assert.deepEqual(run(['detect', 'debt', g.rule, g.report]).result.detail?.findings?.map((f: any) => f.kind), ['stale']);
  const b = world({ debtCase: 'RED', extra: (i) => ({ accepted: [{ case: i.debtCase, owner: 'Owner' }], ceiling: [i.debtCase] }) });
  assert.equal(run(['detect', 'debt', b.rule, b.report]).result.outcome, 'UNKNOWN', 'an entry without its exit is UNKNOWN');
});
