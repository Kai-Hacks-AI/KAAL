/*---
id: TC104
guid: 1a6cd020-308d-4c28-852d-56730b45c740
verifies: [fa9ef9b3-ff0c-476a-9868-9956ab2a5946]
---*/
// Target Case, RED until the DO delivers `kaal-controls check`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { file, report, rule, run, shipped, tmp } from './support.ts';

test('REQ4: the result contract', () => {
  const bad = run(['check']);
  assert.equal(bad.status, 3);
  const unreadable = run(['check', join(tmp(), 'absent-rule.json'), report({ cases: {}, execution: {}, complete: true })]);
  assert.equal(unreadable.status, 3);
  const ok = run(['check', rule(['g1']), report({ cases: { g1: 'GREEN' }, execution: { g1: 'succeeded' }, complete: true })]);
  assert.equal(ok.result.schema, 'kaal-shares/result@1');
  assert.equal(ok.result.tool, 'kaal-controls');
  assert.equal(ok.result.kind, 'deterministic');
  assert.equal(ok.result.execution, 'completed');
  assert.ok(ok.result.detail?.cases && 'g1' in ok.result.detail.cases);
  assert.equal(bad.result.execution, 'failed');
});
