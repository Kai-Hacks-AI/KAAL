/*---
id: TC22
guid: fca8e527-624e-42d6-8618-900e16df0014
verifies: [38e402c8-4132-465a-844b-df30d9a1cdea]
---*/
// Block Case of CHG8: reads what the public command reports. The Owner has not recorded the App id: UNKNOWN (skipped), never GREEN.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const command = fileURLToPath(new URL('../../../13-source/kaal-hosts.ts', import.meta.url));

test('TC22 verifies BLK1: the Publisher App id is recorded', (t) => {
  const r = spawnSync(process.execPath, [command, 'publisher', 'identity'], { encoding: 'utf8' });
  const report = JSON.parse(r.stdout.trim().split('\n').pop() ?? '').detail;
  if (report?.appId === null || report?.appId === undefined) return t.skip('UNKNOWN: the Owner has not recorded the Publisher App id');
  assert.ok(Number.isInteger(report.appId) && report.appId > 0);
});
