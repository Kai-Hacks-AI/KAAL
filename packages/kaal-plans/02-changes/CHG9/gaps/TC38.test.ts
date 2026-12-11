/*---
id: TC38
guid: 0d8a9b5b-3d4f-48ac-81f9-c2042934ae30
verifies: [e08ad773-e931-4d4c-871f-3e5bba24f7de]
---*/
// Change Case of GAP1: help is answered by the command.
// RED at PLAN: the command treats help as wrong usage (CHG9).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';
import { own } from '../../../11-requirements/conformance.ts';

test('GAP1: kaal-plans help exits 0 and prints text', () => {
  const run = spawnSync(process.execPath, [join(own, '13-source', 'scripts', 'kaal-plans.ts'), 'help'], { encoding: 'utf8' });
  assert.equal(run.status, 0);
  assert.ok(run.stdout.trim().length > 0);
});
