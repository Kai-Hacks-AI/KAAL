/*---
id: TC58
guid: fb89f4d1-83cb-4450-ba03-a797c77ea3e0
verifies: [c11d556e-9ea1-4af2-b99b-ce0e0327cf2f]
---*/
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../', import.meta.url);
const NAME = '@kaihacksai/kaal-shares';
// The version GUIDES declares and the integrity npmjs published for it (the clean resolution of 2026-12-10 and the registry packument agree).
const VERSION = '0.0.1-rc.0';
const PUBLISHED_INTEGRITY = 'sha512-9hJ9RpwXIKMl5zgkXxSWfNrMtE2vsGnws5WooDBDxubfvHNArhlOj3tdQ8GGzRAG1FMv36yHEJwOjfzB/E7fxQ==';

const pkg = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));
const lock = JSON.parse(readFileSync(new URL('package-lock.json', root), 'utf8'));

test('REQ13: SHARES is declared at the exact published version and nothing is bundled', () => {
  assert.equal(pkg.dependencies?.[NAME], VERSION, 'an exact version, not a range, tag or file');
  assert.equal(pkg.bundleDependencies, undefined);
  assert.equal(pkg.bundledDependencies, undefined);
  const vendored = existsSync(new URL('vendor/', root)) ? readdirSync(new URL('vendor/', root)).filter((f) => /kaal-shares.*\.tgz$/.test(f)) : [];
  assert.deepEqual(vendored, [], 'no vendored SHARES tarball');
});

test('REQ13: the lockfile resolves SHARES from npmjs with the published integrity', () => {
  const entry = lock.packages?.[`node_modules/${NAME}`];
  assert.ok(entry, 'the lockfile holds SHARES');
  assert.equal(entry.version, VERSION);
  assert.equal(new URL(entry.resolved).host, 'registry.npmjs.org');
  assert.notEqual(entry.inBundle, true);
  assert.equal(entry.integrity, PUBLISHED_INTEGRITY, 'the integrity is the one npmjs published');
});

test('REQ13: SHARES types come from the published package, not a local declaration', () => {
  assert.equal(existsSync(new URL('13-source/skills/kaal-guides/scripts/shares.d.ts', root)), false);
});
