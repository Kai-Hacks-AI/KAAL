/*---
id: TC3
guid: 25d17dd1-4185-4634-94f6-06be29a4a415
verifies: [5eafbc2b-53b2-49c0-8659-a9e2a34be1f4]
---*/
// Enduring Case of REQ3, through the public library only. It judges what HOSTS supplies for any declared App: its identity report follows the declaration. It does not depend on a fact the Owner has to supply.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { appIdentity } from '@kaihacksai/kaal-hosts';

const declarations = fileURLToPath(new URL('./fixtures-github-apps/valid/', import.meta.url));

test('TC3 verifies REQ3: the identity of a declared App follows its declaration and derives the bypass actor from the id', () => {
  const result = appIdentity({ app: 'sound', declarations });
  const report = result.detail as any;
  assert.equal(result.outcome, 'PASS', JSON.stringify(result));
  assert.equal(report.schema, 'kaal-hosts/app-identity@1');
  assert.equal(report.app, 'sound');
  assert.deepEqual(report.abilities, ['create-release-tag']);
  assert.deepEqual(report.bypassActor, { actor_id: 101, actor_type: 'Integration', bypass_mode: 'always' });
});

test('TC3 verifies REQ3: an unrecorded App id is reported as it is, never guessed', () => {
  const result = appIdentity({ app: 'unrecorded', declarations });
  assert.equal(result.outcome, 'PASS', JSON.stringify(result));
  assert.equal((result.detail as any).appId, null);
  assert.equal((result.detail as any).bypassActor, null);
  assert.deepEqual(result.diagnostics.map((d) => d.code), ['app-id-not-recorded']);
});
