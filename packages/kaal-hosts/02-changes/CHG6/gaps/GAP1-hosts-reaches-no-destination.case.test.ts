/*---
id: TC19
guid: 7d3a5c10-92e4-4b6f-8a1d-e40f6b2c9d57
verifies: [2b7d9e44-81c3-4a06-b5f2-7c1e90d3a6b8]
---*/
// Change Case of CHG6: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const command = fileURLToPath(new URL('../../../13-source/kaal-hosts.ts', import.meta.url));

test('TC19 verifies GAP1: HOSTS answers help for destination read', () => {
  const r = spawnSync(process.execPath, [command, 'destination', 'read', 'help'], { encoding: 'utf8' });
  assert.match(r.stdout, /destination/i, r.stdout || r.stderr);
  assert.equal(r.status, 0);
});
