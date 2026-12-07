/*---
id: TC605
guid: 07c46b04-5555-4d20-8b6b-30b4b3d86082
verifies: [c51ce66a-ec63-4d5c-ab50-4d9cdcf609b7]
---*/
// Change Case: it lives in the Change, verifies the gap on its own fixtures and dies with CHG3.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, run, exitCodeOf } from './support.ts';

test('GAP5 is closed', async () => {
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
