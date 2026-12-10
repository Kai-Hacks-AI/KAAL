/*---
id: TC92
guid: 33c74bfc-23cf-4301-acca-e5a0f716fbaa
verifies: [3421046a-25bb-4493-a9f9-d0248f61179f]
---*/
// Change Case of CHG25: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const read = (name: string) => JSON.parse(readFileSync(new URL(name, root), 'utf8'));

test('TC92 verifies GAP1: the manifest and the lockfile declare 0.0.1-rc.1', () => {
  const manifest = read('package.json');
  const lock = read('package-lock.json');
  assert.equal(manifest.version, '0.0.1-rc.1');
  assert.equal(lock.version, '0.0.1-rc.1');
  assert.equal(lock.packages[''].version, '0.0.1-rc.1');
});
