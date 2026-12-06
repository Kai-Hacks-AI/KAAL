/*---
id: TC805
guid: 1f9528e0-142e-48e1-996d-80f451cb053c
verifies: [a197434c-9f8a-4a70-9bfb-54b5ba8de072]
---*/
// Target Case, RED until the DO delivers the DETECTS library and `kaal-detects list`. Public interface only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fixture, library, run, shipped } from './support.ts';

test('REQ5: list command', async () => {
  const r = run(['list', fixture()]);
  assert.equal(r.status, 0);
  assert.equal(r.result.schema, 'kaal-shares/result@1');
  assert.deepEqual(r.result.detail?.defects?.map((d: any) => d.id), ['BUG1', 'BUG2']);
  assert.equal(run(['list', fixture({ breakOne: true })]).status, 2);
  assert.equal(run(['list', '/nonexistent-kaal-folder']).status, 3);
});
