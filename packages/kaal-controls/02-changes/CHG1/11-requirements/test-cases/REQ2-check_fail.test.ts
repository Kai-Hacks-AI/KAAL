/*---
id: TC102
guid: 52e6d42d-2faa-47c5-a81e-b43e4211003c
verifies: [8894c12d-45c2-436e-9137-44280afca2df]
---*/
// Target Case, RED until the DO delivers `kaal-controls check`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { file, report, rule, run, shipped, tmp, exitCodeOf } from './support.ts';

test('REQ2: a RED observed Case', async () => {
  const red = run(['check', 'required', rule(['g1']), report({ cases: { g1: 'RED' }, execution: { g1: 'succeeded' }, complete: true })]);
  assert.equal(red.status, await exitCodeOf(red.result));
  assert.equal(red.result.outcome, 'FAIL');
  const mixed = run(['check', 'required', rule(['g1', 'g2']), report({ cases: { g1: 'RED' }, execution: { g1: 'succeeded' }, complete: true })]);
  assert.equal(mixed.status, await exitCodeOf(mixed.result));
  assert.equal(mixed.result.outcome, 'UNKNOWN');
  const crashed = run(['check', 'required', rule(['g1']), report({ cases: { g1: 'RED' }, execution: { g1: 'failed' }, complete: false })]);
  assert.equal(crashed.status, await exitCodeOf(crashed.result));
  assert.equal(crashed.result.outcome, 'UNKNOWN');
});
