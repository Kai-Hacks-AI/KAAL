/*---
id: TC808
guid: 1bde2024-bea6-47f7-b044-9883dbdf34d2
verifies: [79b5eb59-bfc4-44e3-b925-662888b21807]
---*/
// Target Case, RED until the DO delivers the DETECTS library and `kaal-detects list`. Public interface only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fixture, library, run, shipped } from './support.ts';

test('NFR1: deterministic output', async () => {
  const a = run(['list', fixture()]);
  const b = run(['list', fixture({ reverse: true })]);
  assert.ok(a.text.length > 0);
  assert.equal(a.text, b.text);
});
