/*---
id: TC665
guid: b2e29d2f-5ab9-4134-8c44-213aa2dd2177
verifies: [fca592db-9d21-476b-bdca-f5108e1ef5c4]
---*/
// Change Test Case of CHG58: it dies with the Change. The real outdated-hint.sh runs with stub npm and gh.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { outdated, pkg, run, world } from './outdated-hint.fixture.ts';

test('GAP2: a failed registry call is UNKNOWN, never up to date, and still exit 0', () => {
  const r = world({ files: pkg('kaal-a'), npm: { 'kaal-a': { out: '', code: 1 } } });
  const a = run(r, ['packages/kaal-a/x.md']);
  assert.equal(a.code, 0); assert.match(a.out, /^hint: kaal-a: UNKNOWN \(/m); assert.ok(!/up to date/.test(a.out), a.out);
});
test('GAP2: an exit that is neither answer is UNKNOWN, and so is a result that is not JSON', () => {
  const r = world({ files: pkg('kaal-a'), npm: { 'kaal-a': { out: '', code: 127 } } });
  assert.match(run(r, ['packages/kaal-a/x.md']).out, /^hint: kaal-a: UNKNOWN/m);
  const s = world({ files: pkg('kaal-a'), npm: { 'kaal-a': { out: 'npm ERR! network', code: 1 } } });
  assert.match(run(s, ['packages/kaal-a/x.md']).out, /^hint: kaal-a: UNKNOWN/m);
});
