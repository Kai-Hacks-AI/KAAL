/*---
id: TC508
guid: dc26e525-f92b-4e29-bc0b-0e5715b5795d
verifies: [7bc6d5f4-d81d-4176-8bb6-8de07bfaf97a]
---*/
// Target Case, RED until the DO delivers the debt engine. Public interface only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, run } from './support.ts';

test('REQ8: accepted', () => {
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
