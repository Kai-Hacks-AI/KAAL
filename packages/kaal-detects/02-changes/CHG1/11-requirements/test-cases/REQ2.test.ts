/*---
id: TC802
guid: a7dde3d9-1e68-4e2f-ad94-0efbc747bc9a
verifies: [746fa44f-834e-4e17-9881-28009e951e28]
---*/
// Target Case, RED until the DO delivers the DETECTS library and `kaal-detects list`. Public interface only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fixture, library, run, shipped } from './support.ts';

test('REQ2: ids', async () => {
  const s = await library();
  assert.ok(s, 'the library entry exists');
  assert.equal(s.nextId(['BUG1', 'BUG3', 'junk']), 'BUG4');
  assert.equal(s.nextId([]), 'BUG1');
});
