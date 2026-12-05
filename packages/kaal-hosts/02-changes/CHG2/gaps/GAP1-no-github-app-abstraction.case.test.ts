/*---
id: TC4
guid: 447d488e-a08e-44cf-a3dd-a62b41a9da2d
verifies: [12e6534f-6308-442f-9970-8cc63f43adf7]
---*/
// Change Case of CHG2: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const command = fileURLToPath(new URL('../../../13-source/kaal-hosts.ts', import.meta.url));

test('TC4 verifies GAP1: HOSTS answers github-app check for an unknown App with failed, not with a crash', () => {
  const r = spawnSync(process.execPath, [command, 'github-app', 'check', 'no-such-app'], { encoding: 'utf8' });
  assert.equal(r.status, 1, r.stderr || r.stdout);
  assert.match(r.stdout + r.stderr, /failed/);
});
