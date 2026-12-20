/*---
id: TC664
guid: 5f462f40-2c01-4041-b37b-01b5f7123651
verifies: [8270fb8d-b31d-45c3-afa8-a34a986f6ea7]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pkg, run, view, world } from './outdated-hint.fixture.ts';

test('GAP1: each declared dependency is asked once and a newer release gets one hint line', () => {
  const r = world({ files: { ...pkg('kaal-a', { zod: '3.0.0' }, { typescript: '5.9.3' }), ...pkg('kaal-b', { left: '1.0.0' }) }, npm: { typescript: { out: view('6.0.1') }, zod: { out: view('3.0.0') } } });
  const a = run(r, ['packages/kaal-a/x.md']);
  assert.equal(a.code, 0); assert.match(a.out, /^hint: kaal-a: typescript 5\.9\.3 -> 6\.0\.1$/m);
  assert.deepEqual([...a.npmCalls].sort(), ['typescript', 'zod'], 'only the touched package is asked: ' + a.npmCalls);
  assert.ok(!/zod|kaal-b/.test(a.out), 'an answered, current dependency and an untouched package are not mentioned: ' + a.out);
});
test('GAP1: only complete evidence says up to date, and it says how many were checked', () => {
  const r = world({ files: pkg('kaal-a', { zod: '3.0.0' }, { typescript: '5.9.3' }), npm: { typescript: { out: view('5.9.3') }, zod: { out: view('3.0.0') } } });
  const a = run(r, ['packages/kaal-a/x.md']); assert.equal(a.code, 0); assert.match(a.out, /^hint: kaal-a: up to date \(2 dependencies checked\)$/m);
});
test('GAP1: a pinned version newer than the latest release is not outdated', () => {
  const r = world({ files: pkg('kaal-a', {}, { typescript: '6.0.0' }), npm: { typescript: { out: view('5.9.3') } } });
  const a = run(r, ['packages/kaal-a/x.md']); assert.ok(!/->/.test(a.out), a.out); assert.match(a.out, /up to date/);
});
test('GAP1: our own packages are not asked, and a folder without package.json is not touched', () => {
  const r = world({ files: { ...pkg('kaal-a', { '@kaihacksai/kaal-shares': '0.0.1-rc.0' }, { typescript: '5.9.3' }), 'packages/kaal-r/x.md': 'x' }, npm: { typescript: { out: view('5.9.3') } } });
  const a = run(r, ['packages/kaal-a/x.md', 'packages/kaal-r/x.md']); assert.deepEqual(a.npmCalls, ['typescript']);
});
