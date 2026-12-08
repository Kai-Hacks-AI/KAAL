/*---
id: TC3
guid: 25d17dd1-4185-4634-94f6-06be29a4a415
verifies: [5eafbc2b-53b2-49c0-8659-a9e2a34be1f4]
---*/
// Enduring Case of REQ3, through the public library only. It judges what HOSTS supplies: the declared identity and its report. It does not depend on a fact the Owner has to supply.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { publisherIdentity } from '@kaihacksai/kaal-hosts';

// The declarations are HOSTS' own, beside its source. The Case names the folder: the compiled library does not carry it (a finding for the packaging Change, not decided here).
const declarations = fileURLToPath(new URL('../13-source/github-apps/', import.meta.url));

test('TC3 verifies REQ3: the Publisher is the one declared identity that may create release tags, and its report follows the declaration', () => {
  const result = publisherIdentity({ declarations });
  const report = result.detail as any;
  assert.equal(result.outcome, 'PASS', JSON.stringify(result));
  assert.equal(report.schema, 'kaal-hosts/publisher-identity@1');
  assert.equal(report.app, 'publisher');
  assert.deepEqual(report.abilities, ['create-release-tag']);
  // An unrecorded id is reported as it is; a recorded one derives the bypass actor.
  if (report.appId === null) assert.equal(report.bypassActor, null);
  else assert.deepEqual(report.bypassActor, { actor_id: report.appId, actor_type: 'Integration', bypass_mode: 'always' });
});
