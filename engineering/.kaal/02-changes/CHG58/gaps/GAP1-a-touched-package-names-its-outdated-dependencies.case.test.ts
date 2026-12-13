/*---
id: TC664
guid: 5f462f40-2c01-4041-b37b-01b5f7123651
verifies: [8270fb8d-b31d-45c3-afa8-a34a986f6ea7]
---*/
// Change Test Case of CHG58: it dies with the Change. The real outdated-hint.sh runs with stub npm and gh.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { outdated, pkg, run, world } from './outdated-hint.fixture.ts';

test('GAP1: a touched package with an outdated dependency gets one hint line', () => {
  const r = world({ files: { ...pkg('kaal-a'), ...pkg('kaal-b') }, npm: { 'kaal-a': { out: outdated('typescript', '5.9.3', '6.0.1'), code: 1 }, 'kaal-b': { out: '{}', code: 0 } } });
  const a = run(r, ['packages/kaal-a/x.md']);
  assert.equal(a.code, 0); assert.match(a.out, /^hint: kaal-a: typescript 5\.9\.3 -> 6\.0\.1$/m);
  assert.equal(a.npmCalls.length, 1, 'only the touched package is asked: ' + a.npmCalls);
  assert.ok(!/kaal-b/.test(a.out), 'an untouched package is not mentioned');
});
test('GAP1: a touched package with nothing outdated says so', () => {
  const r = world({ files: pkg('kaal-a'), npm: { 'kaal-a': { out: '', code: 0 } } });
  const a = run(r, ['packages/kaal-a/x.md']); assert.equal(a.code, 0); assert.match(a.out, /^hint: kaal-a: up to date$/m);
});
test('GAP1: a folder without package.json is not asked', () => {
  const r = world({ files: { 'packages/kaal-r/x.md': 'x' } });
  const a = run(r, ['packages/kaal-r/x.md']); assert.equal(a.npmCalls.length, 0);
});
