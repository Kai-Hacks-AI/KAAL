/*---
id: TC104
guid: 1a6cd020-308d-4c28-852d-56730b45c740
verifies: [fa9ef9b3-ff0c-476a-9868-9956ab2a5946]
---*/
// Target Case, RED until the DO delivers `kaal-controls detect`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { exitCodeOf, report, rule, run, sharesCheck, tmp } from './support.ts';

test('REQ4: the SHARES result and exit code', async () => {
  const printed = [
    run(['detect', 'required', rule(['g1']), report({ cases: { g1: 'GREEN' }, execution: { g1: 'succeeded' }, complete: true })]),
    run(['detect']),
    run(['detect', 'required', join(tmp(), 'absent-rule.json'), report({ cases: {}, execution: {}, complete: true })]),
  ];
  for (const r of printed) {
    // 1. Conformance, asked of SHARES on its own: a missing or malformed result is not conforming, whatever code it maps to.
    assert.ok(Object.keys(r.result).length > 0, 'the command printed a result');
    assert.equal(sharesCheck(r.result).result.outcome, 'PASS', 'the printed result conforms to the SHARES envelope');
    // 2. Exit-code consistency, asked of SHARES separately: the code returned is the one the result requires.
    assert.equal(sharesCheck(r.result, r.status).result.outcome, 'PASS', 'the exit code is the one the result requires');
    assert.equal(r.status, await exitCodeOf(r.result), 'the exit code is the SHARES mapping of the printed result');
  }
  assert.ok(printed[0].result.detail?.cases && 'g1' in printed[0].result.detail.cases, 'what was found per Case travels in detail');
  for (const r of printed.slice(1)) assert.equal(r.result.outcome, undefined, 'an execution problem carries no evidence outcome');
});
