/*---
id: TC18
guid: ac06e308-449b-4b64-b941-2dbdf6d53c62
verifies: [09840103-5ad0-42d6-b7ba-e196c7ca2987]
---*/
// Change Case of CHG5: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const command = fileURLToPath(new URL('../../../13-source/kaal-hosts.ts', import.meta.url));

test('TC18 verifies GAP1: HOSTS answers kaal-hosts host', () => {
  const r = spawnSync(process.execPath, [command, 'host'], { encoding: 'utf8' });
  assert.ok(JSON.parse(r.stdout.trim().split('\n').pop() ?? '').detail?.facts, r.stdout || r.stderr);
});
