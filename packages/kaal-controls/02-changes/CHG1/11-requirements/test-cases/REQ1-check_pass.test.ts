/*---
id: TC101
guid: 6f573e5e-3171-4e2e-9f16-6d1f80d07f71
verifies: [91c3809d-e1e9-471e-9bd1-879f4d87a82a]
---*/
// Target Case, RED until the DO delivers `kaal-controls check`. Id is provisional: Core assigns ids.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { file, report, rule, run, shipped, tmp } from './support.ts';

test('REQ1: a complete GREEN report', () => {
  const r = run(['check', rule(['g1']), report({ cases: { g1: 'GREEN' }, execution: { g1: 'succeeded' }, complete: true })]);
  assert.equal(r.status, 0);
  assert.equal(r.result.verdict, 'PASS');
});
