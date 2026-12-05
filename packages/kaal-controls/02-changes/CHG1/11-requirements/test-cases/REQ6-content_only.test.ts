/*---
id: TC106
guid: 923a4743-88d4-4430-9cd7-b9b3327a0b19
verifies: [8b35c4aa-b91b-41a3-b96f-8231ee98a0fd]
---*/
// Target Case, RED until the DO delivers `kaal-controls check`. Id is provisional: Core assigns ids.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { file, report, rule, run, shipped, tmp } from './support.ts';

test('REQ6: the same inputs in two places', () => {
  const input = report({ cases: { g1: 'GREEN' }, execution: { g1: 'succeeded' }, complete: true });
  const a = run(['check', rule(['g1']), input], { cwd: tmp() });
  const b = run(['check', rule(['g1']), input], { cwd: tmp(), env: { GITHUB_HEAD_REF: 'x', GITHUB_EVENT_NAME: 'pull_request' } });
  assert.equal(a.result.verdict, 'PASS');
  assert.deepEqual(a.result, b.result);
  assert.equal(a.status, b.status);
});
