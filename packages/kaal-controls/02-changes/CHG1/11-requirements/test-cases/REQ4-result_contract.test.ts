/*---
id: TC104
guid: 1a6cd020-308d-4c28-852d-56730b45c740
verifies: [fa9ef9b3-ff0c-476a-9868-9956ab2a5946]
---*/
// Target Case, RED until the DO delivers `kaal-controls check`. Id is provisional: Core assigns ids.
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
  assert.equal(typeof ok.result.schema, 'string');
  assert.ok(ok.result.cases && 'g1' in ok.result.cases);
});
