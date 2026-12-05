/*---
id: TC104
guid: 1a6cd020-308d-4c28-852d-56730b45c740
verifies: [fa9ef9b3-ff0c-476a-9868-9956ab2a5946]
---*/
// Target Case, RED until the DO delivers `kaal-controls check`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { exitCodeOf, report, rule, run, tmp } from './support.ts';

test('REQ4: the SHARES result and exit code', async () => {
  const ok = run(['check', rule(['g1']), report({ cases: { g1: 'GREEN' }, execution: { g1: 'succeeded' }, complete: true })]);
  assert.equal(ok.status, await exitCodeOf(ok.result), 'the exit code is the SHARES mapping of the printed result');
  assert.ok(ok.result.detail?.cases && 'g1' in ok.result.detail.cases, 'what was found per Case travels in detail');
  for (const args of [['check'], ['check', join(tmp(), 'absent-rule.json'), report({ cases: {}, execution: {}, complete: true })]]) {
    const bad = run(args);
    assert.equal(bad.status, await exitCodeOf(bad.result), 'an execution problem maps through SHARES too');
    assert.equal(bad.result.outcome, undefined, 'an execution problem carries no evidence outcome');
  }
});
