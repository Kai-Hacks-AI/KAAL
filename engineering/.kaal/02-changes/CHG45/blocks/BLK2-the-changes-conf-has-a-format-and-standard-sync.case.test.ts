/*---
id: TC632
guid: 28dd4ab8-c93b-4a60-9c1d-5bbb583e8772
verifies: [a6bf093b-fc9e-4726-8c98-3aee0635af3f]
---*/
// Block Test Case of CHG45: it dies with the Change. GREEN means the DO may start. It asks main, never the checkout.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const run = (...a: string[]) => spawnSync('git', a, { cwd: repo, encoding: 'utf8' });

test('BLK2: main names the type standard:sync and a changes.conf format under the CHANGES package', () => {
  if (run('rev-parse', '--verify', '--quiet', 'origin/main').status !== 0) assert.fail('UNKNOWN: origin/main is not available here, so main cannot be asked');
  const sync = run('grep', '-rl', 'standard:sync', 'origin/main', '--', 'packages/kaal-changes');
  assert.ok(sync.stdout.trim().length > 0, 'standard:sync is defined in the CHANGES package on main');
  const conf = run('grep', '-rl', 'changes.conf', 'origin/main', '--', 'packages/kaal-changes');
  assert.ok(conf.stdout.trim().length > 0, 'the changes.conf format is defined in the CHANGES package on main');
});
