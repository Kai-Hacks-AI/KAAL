/*---
id: TC4
guid: 3917994d-90bf-4985-9897-3c3cf0b57d6a
verifies: [93b92536-43f1-4771-9cd8-a2575adba02b]
---*/
// Case of the release 0.0.1-rc.0, next to it: its declared composition is well formed, through the public command only. Imports nothing outside node:*.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';

const cli = join(import.meta.dirname, '..', '..', '..', '..', '..', 'dist', 'skills', 'kaal-releases', 'scripts', 'kaal-releases.js');

test('0.0.1-rc.0: the declared composition is well formed (PASS, exit 0)', () => {
  const r = spawnSync('node', [cli, 'composition', import.meta.dirname], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr || r.stdout);
  assert.equal(JSON.parse(r.stdout).outcome, 'PASS');
});
