/*---
id: TC3
guid: 25d17dd1-4185-4634-94f6-06be29a4a415
verifies: [5eafbc2b-53b2-49c0-8659-a9e2a34be1f4]
---*/
// Enduring Case of REQ3, through the public command only. It judges what HOSTS supplies: the declared identity and its report. It does not depend on a fact the Owner has to supply.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const command = fileURLToPath(new URL('../13-source/kaal-hosts.ts', import.meta.url));

test('TC3 verifies REQ3: the Publisher is the one declared identity that may create release tags, and its report follows the declaration', () => {
  const r = spawnSync(process.execPath, [command, 'publisher', 'identity'], { encoding: 'utf8' });
  const result = JSON.parse(r.stdout.trim().split('\n').pop() ?? '');
  const report = result.detail;
  assert.equal(r.status, 0, r.stderr || r.stdout);
  assert.equal(result.outcome, 'PASS');
  assert.equal(report.schema, 'kaal-hosts/publisher-identity@1');
  assert.equal(report.app, 'publisher');
  assert.deepEqual(report.abilities, ['create-release-tag']);
  // An unrecorded id is reported as it is; a recorded one derives the bypass actor.
  if (report.appId === null) assert.equal(report.bypassActor, null);
  else assert.deepEqual(report.bypassActor, { actor_id: report.appId, actor_type: 'Integration', bypass_mode: 'always' });
});
