/*---
id: TC49
guid: 8e30434f-8da1-4789-91b0-448401b1b624
verifies: [c623454e-a076-4925-8975-6e679abfd715]
---*/
// Change Case of GAP1: the command judges a plan file with no Change beside it.
// RED at PLAN: the command has no verify (CHG13).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';
import { own } from '../../../11-requirements/conformance.ts';

test('GAP1: verify of a lone plan file is a PASS result', () => {
  const file = join(own, '11-requirements', 'fixtures', 'verify', 'ok', 'plan.md');
  const run = spawnSync(process.execPath, [join(own, '13-source', 'skills', 'kaal-plans', 'scripts', 'kaal-plans.ts'), 'verify', file], { encoding: 'utf8' });
  const result = JSON.parse(run.stdout.trim().split('\n').at(-1)!);
  assert.equal(result.schema, 'kaal-shares/result@1');
  assert.equal(result.outcome, 'PASS');
  assert.equal(run.status, 0);
});
