/*---
id: TC804
guid: 9082baf4-2110-486f-b48f-c1387abfcce4
verifies: [a15d395c-6df6-47a7-8026-bdb4ba006912]
---*/
// Target Case, RED until the DO delivers the DETECTS library and `kaal-detects list`. Public interface only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fixture, library, run, shipped } from './support.ts';

test('REQ4: declared elements', async () => {
  const s = await library();
  assert.ok(s, 'the library entry exists');
  const rec = (d: string) => '---\nid: BUG1\nguid: 6c1f6f0e-1111-4111-8111-111111111111\ndeclares: [' + d + ']\nside: content\n---\n';
  assert.ok(s.readDefect(rec('packages/kaal-hosting/package.json#dependencies.cross-spawn, package-lock.json, packages/kaal-hosting/t/T174.test.mjs')));
  for (const bad of ['packages/*/package.json', '/etc/passwd', '../outside.json']) assert.equal(s.readDefect(rec(bad)), undefined, bad);
});
