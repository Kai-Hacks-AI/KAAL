/*---
id: TC505
guid: f92d741c-e7d7-401b-84fc-f76d693079db
verifies: [d5fc417f-8465-443e-9403-ca079ab7532e]
---*/
// Target Case, RED until the DO delivers the debt engine. Public interface only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, run, exitCodeOf } from './support.ts';

test('REQ5: unknown', async () => {
  const cases: Array<[string, ReturnType<typeof world>]> = [
    ['incomplete run', world({ complete: false })],
    ['planned Case missing', world({ blockCase: null })],
    ['a Case that is UNKNOWN', world({ gapCase: 'UNKNOWN' })],
    ['foreign report', world({ schema: 'x/y@1' })],
    ['a phase the check does not know', world({ phase: 'later' })],
    ['a debt kind the engine does not know', world({ extra: () => ({ later: [] }) })],
    ['a known entry without its Defect', world({ debtCase: 'RED', extra: (i) => ({ known: [{ case: i.debtCase }] }) })],
    ['an accepted entry without its owner or exit', world({ debtCase: 'RED', extra: (i) => ({ accepted: [{ case: i.debtCase, owner: 'Owner' }] }) })],
    ['a regression entry without its release', world({ debtCase: 'RED', extra: (i) => ({ regression: [{ case: i.debtCase }] }) })],
    ['a planned that is no list', world({ planned: 'x' })],
    ['a planned list with a guid that is no string', world({ planned: [1] })],
  ];
  for (const [name, w] of cases) {
    const r = run(['detect', 'debt', w.rule, w.report]);
    assert.equal(r.result.outcome, 'UNKNOWN', name);
    assert.notEqual(r.status, 0, `${name} is never exit 0`);
    assert.equal(r.status, await exitCodeOf(r.result), name);
  }
});
