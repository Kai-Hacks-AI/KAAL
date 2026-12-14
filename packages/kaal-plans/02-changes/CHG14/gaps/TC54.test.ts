/*---
id: TC54
guid: 6ff1ca9b-b577-4bae-9c9f-e59324750d53
verifies: [c1d9b4dc-4a5c-48b8-b76f-477d8bdb45db]
---*/
// Change Case of GAP2: the command states that it has no verifier for a standard plan.
// RED at PLAN: the command has no verify standard (CHG14).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';
import { own } from '../../../11-requirements/conformance.ts';

test('GAP2: verify standard of a template is UNKNOWN and exits 2', () => {
  const run = spawnSync(process.execPath, [join(own, '13-source', 'skills', 'kaal-plans', 'scripts', 'kaal-plans.ts'), 'verify', 'standard', 'amend'], { encoding: 'utf8' });
  const result = JSON.parse(run.stdout.trim().split('\n').at(-1)!);
  assert.equal(result.outcome, 'UNKNOWN');
  assert.equal(run.status, 2);
});
