/*---
id: TC44
guid: 1ac9d2a2-f440-449c-855b-8a52372d32d6
verifies: [820167ad-875c-442c-9024-b9e53f2b2946]
---*/
// Change Case of GAP1: the command prints a SHARES result.
// RED at PLAN: the command prints its own report (CHG11).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';
import { own } from '../../../11-requirements/conformance.ts';

test('GAP1: the last line of the command is a kaal-shares/result@1', () => {
  const dir = join(own, '11-requirements', 'fixtures', 'ready');
  const run = spawnSync(process.execPath, [join(own, '13-source', 'scripts', 'kaal-plans.ts'), 'ready', join(dir, '02-changes', 'C1'), '--results', join(dir, 'results.json')], { encoding: 'utf8' });
  assert.equal(JSON.parse(run.stdout.trim().split('\n').at(-1)!).schema, 'kaal-shares/result@1');
});
