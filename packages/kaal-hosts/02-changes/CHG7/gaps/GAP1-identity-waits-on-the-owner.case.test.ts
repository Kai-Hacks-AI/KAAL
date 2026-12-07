/*---
id: TC21
guid: b6732ded-0107-43ea-93d2-9d5c5b26e7db
verifies: [7dad6fe7-05e4-4114-9686-bb4a8ad53c6e]
---*/
// Change Case of CHG7: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const command = fileURLToPath(new URL('../../../13-source/kaal-hosts.ts', import.meta.url));

test('TC21 verifies GAP1: an unrecorded App id is reported as null and the command passes', () => {
  const r = spawnSync(process.execPath, [command, 'publisher', 'identity'], { encoding: 'utf8' });
  const result = JSON.parse(r.stdout.trim().split('\n').pop() ?? '');
  assert.equal(result.outcome, 'PASS', r.stdout);
  assert.equal(r.status, 0);
  assert.equal(result.detail.appId, null);
  assert.ok(result.diagnostics.some((d: { code: string }) => d.code === 'app-id-not-recorded'));
});
