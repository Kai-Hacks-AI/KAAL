/*---
id: TC53
guid: 87555f7c-818a-4641-9d81-9e4c9107b032
verifies: [e985186b-1f02-4404-954f-3eb1b2e01242]
---*/
// Change Case of GAP1: the command checks itself.
// RED at PLAN: the command has no verify self (CHG14).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';
import { own } from '../../../11-requirements/conformance.ts';

test('GAP1: verify self prints a PASS result', () => {
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
  const run = spawnSync(process.execPath, [join(own, '13-source', 'skills', 'kaal-plans', 'scripts', 'kaal-plans.ts'), 'verify', 'self'], { encoding: 'utf8', env });
  const result = JSON.parse(run.stdout.trim().split('\n').at(-1)!);
  assert.equal(result.outcome, 'PASS');
  assert.equal(run.status, 0);
});
