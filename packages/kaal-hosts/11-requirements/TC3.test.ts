/*---
id: TC3
guid: 25d17dd1-4185-4634-94f6-06be29a4a415
verifies: [5eafbc2b-53b2-49c0-8659-a9e2a34be1f4]
---*/
// Enduring Case of REQ3, through the public command only. UNKNOWN (skipped) while the Owner has not recorded the App id.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const command = fileURLToPath(new URL('../13-source/kaal-hosts.ts', import.meta.url));

test('TC3 verifies REQ3: the Publisher is the one identity that may create release tags', (t) => {
  const r = spawnSync(process.execPath, [command, 'publisher', 'identity'], { encoding: 'utf8' });
  const result = JSON.parse(r.stdout.trim().split('\n').pop() ?? '');
  const report = result.detail;
  assert.equal(report.schema, 'kaal-hosts/publisher-identity@1');
  assert.equal(report.app, 'publisher');
  assert.deepEqual(report.abilities, ['create-release-tag']);
  if (report.appId === null) {
    assert.equal(result.outcome, 'UNKNOWN', 'an unrecorded App id is UNKNOWN evidence, never a pass');
    return t.skip('UNKNOWN: the Owner has not recorded the Publisher App id');
  }
  assert.equal(r.status, 0, r.stderr || r.stdout);
  assert.ok(Number.isInteger(report.appId) && report.appId > 0);
  assert.deepEqual(report.bypassActor, { actor_id: report.appId, actor_type: 'Integration', bypass_mode: 'always' });
});
