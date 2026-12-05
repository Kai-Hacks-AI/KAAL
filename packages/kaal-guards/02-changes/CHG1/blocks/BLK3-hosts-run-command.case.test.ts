/*---
id: TC23
guid: 8d4b0415-e2cc-4e9b-9d86-e686e449f9c7
verifies: [02275115-e536-404a-bc5a-7f31d9e13b80]
---*/
// The supplier names the function; the names below are placeholders until the supplier confirms them.
// Change Case: it lives in the Change, checks exactly the need of BLK3 and dies with this Change. RED until the supplier delivers.
import assert from 'node:assert/strict';
import { test } from 'node:test';

test('BLK3: HOSTS runs a command line the same on every OS', async () => {
  const hosts: any = await import('@kaihacksai/kaal-hosts');
  assert.equal(typeof hosts.runCommand, 'function');
  const node = `node -e`;
  const piped = await hosts.runCommand({ command: `${node} "process.exit(1)" | ${node} "process.exit(0)"`, cwd: process.cwd() });
  assert.equal(piped.started, true);
  assert.notEqual(piped.exitCode, 0, 'an upstream failure is not masked');
  const missing = await hosts.runCommand({ command: 'kaal-no-such-command-xyz', cwd: process.cwd() });
  assert.ok(missing.started === false || missing.exitCode !== 0);
});
