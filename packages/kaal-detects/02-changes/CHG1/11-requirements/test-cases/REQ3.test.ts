/*---
id: TC803
guid: 238d9fe6-166a-4866-9145-810526bb37f6
verifies: [9eb63b23-7d47-4b05-ac2f-273b7fca0736]
---*/
// Target Case, RED until the DO delivers the DETECTS library and `kaal-detects list`. Public interface only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fixture, library, run, shipped } from './support.ts';

test('REQ3: known-red list', async () => {
  const s = await library();
  assert.ok(s, 'the library entry exists');
  const g = '6c1f6f0e-1111-4111-8111-111111111111';
  assert.deepEqual(s.readKnownRed(JSON.stringify({ defect: g, cases: [g] }))?.cases, [g]);
  assert.equal(s.readKnownRed('{"cases": 1}'), undefined);
  assert.equal(s.readKnownRed('not json'), undefined);
});
