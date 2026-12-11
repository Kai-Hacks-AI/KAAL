/*---
id: TC54
guid: 6fb88fb4-62c6-4fe2-945c-d706394ed9d8
verifies: [34c748ae-f661-4f15-93a4-b0dcc4ef5813]
---*/
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const pkg = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));

test('GAP1: SHARES is a plain dependency at an exact version', () => {
  assert.match(pkg.dependencies?.['@kaihacksai/kaal-shares'] ?? '', /^\d+\.\d+\.\d+(-[\w.]+)?$/, 'an exact registry version');
  assert.ok(!String(pkg.dependencies['@kaihacksai/kaal-shares']).startsWith('file:'), 'not a local file');
});

test('GAP1: nothing is bundled and no SHARES tarball is vendored', () => {
  assert.equal(pkg.bundleDependencies, undefined, 'no bundleDependencies');
  const vendored = existsSync(new URL('vendor/', root)) ? readdirSync(new URL('vendor/', root)).filter((f) => /kaal-shares.*\.tgz$/.test(f)) : [];
  assert.deepEqual(vendored, [], 'no vendored SHARES tarball');
});

test('GAP1: the lockfile resolves SHARES from npmjs', () => {
  const lock = JSON.parse(readFileSync(new URL('package-lock.json', root), 'utf8'));
  const entry = lock.packages?.['node_modules/@kaihacksai/kaal-shares'];
  assert.ok(entry, 'the lockfile holds SHARES');
  assert.equal(new URL(entry.resolved, 'file:///').protocol, 'https:', 'resolved from a registry URL, not a local file');
  assert.equal(new URL(entry.resolved).host, 'registry.npmjs.org');
  assert.notEqual(entry.inBundle, true, 'not bundled');
});
