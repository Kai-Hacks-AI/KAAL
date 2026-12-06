/*---
id: TC801
guid: 07f8f6b0-79e4-43c5-881c-b82712c8df40
verifies: [52567808-801d-403c-b806-ee56e1a1d56e]
---*/
// Target Case, RED until the DO delivers the DETECTS library and `kaal-detects list`. Public interface only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fixture, library, run, shipped } from './support.ts';

test('REQ1: record format', async () => {
  const s = await library();
  assert.ok(s, 'the library entry exists');
  const text = '---\nid: BUG1\nguid: 6c1f6f0e-1111-4111-8111-111111111111\ndeclares: [package-lock.json]\nside: content\n---\n# x\n';
  assert.deepEqual(s.readDefect(text)?.declares, ['package-lock.json']);
  assert.equal(s.readDefect(text)?.side, 'content');
  assert.equal(s.readDefect(text.replace('BUG1', 'X1')), undefined);
  assert.equal(s.readDefect(text.replace('side: content', 'side: both')), undefined);
  assert.equal(s.readDefect(text.replace('side: content\n', '')), undefined);
  assert.equal(s.readDefect(text.replace('declares: [package-lock.json]', 'status: open')), undefined);
});
