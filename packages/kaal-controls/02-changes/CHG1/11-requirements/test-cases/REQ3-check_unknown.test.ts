/*---
id: TC103
guid: 04ca99ff-32d4-4352-acd1-7879c95e4003
verifies: [f9d0b438-bace-4070-abe5-15eba5ae767d]
---*/
// Target Case, RED until the DO delivers `kaal-controls detect`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { file, report, rule, run, shipped, tmp, exitCodeOf } from './support.ts';

test('REQ3: each kind of unusable evidence', async () => {
  const cases = [
    ['no file', join(tmp(), 'absent.json')],
    ['not json', file('{nope')],
    ['foreign schema', file(JSON.stringify({ schema: 'other/1', cases: { g1: 'GREEN' }, execution: { g1: 'succeeded' }, complete: true }))],
    ['guid absent', report({ cases: {}, execution: {}, complete: true })],
    ['guid UNKNOWN', report({ cases: { g1: 'UNKNOWN' }, execution: { g1: 'succeeded' }, complete: true })],
    ['not-run', report({ cases: { g1: 'GREEN' }, execution: { g1: 'not-run' }, complete: true })],
    ['incomplete', report({ cases: { g1: 'GREEN' }, execution: { g1: 'succeeded' }, complete: false })],
  ];
  for (const [name, evidence] of cases) {
    const r = run(['detect', 'required', rule(['g1']), evidence]);
    assert.equal(r.status, await exitCodeOf(r.result), name);
    assert.equal(r.result.outcome, 'UNKNOWN', name);
  }
});
