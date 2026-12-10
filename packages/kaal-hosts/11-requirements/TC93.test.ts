/*---
id: TC93
guid: 7f2d5a1c-3b94-4e6a-8c0d-91a4f5e7b236
verifies: [0ea8b099-915b-4181-9624-490b6db4294a]
hosts:
  abstraction: os
target: [real]
---*/
// REQ21: the manifest and the lockfile state one and the same SemVer version.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../', import.meta.url);
const read = (name: string) => JSON.parse(readFileSync(new URL(name, root), 'utf8'));
const semver = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?(\+[0-9A-Za-z.-]+)?$/;

test('TC93 verifies REQ21: package.json and package-lock.json declare the same SemVer version', () => {
  const manifest = read('package.json');
  const lock = read('package-lock.json');
  assert.match(manifest.version, semver);
  assert.equal(lock.version, manifest.version);
  assert.equal(lock.packages[''].version, manifest.version);
});
