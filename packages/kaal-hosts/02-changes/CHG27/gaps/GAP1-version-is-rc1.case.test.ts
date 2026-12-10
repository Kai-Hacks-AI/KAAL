/*---
id: TC97
guid: 2f5cce26-2fe7-42c5-84a9-ef8c0d129943
verifies: [0f2cb19a-4672-4db0-a11a-c08ba2d0b37a]
---*/
// Change Test Case of CHG27: tests the delta only. It runs and reads no other Test Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const read = (name: string) => JSON.parse(readFileSync(new URL(name, root), 'utf8'));

test('TC97 verifies GAP1: the manifest and the lockfile declare 0.0.1-rc.2', () => {
  const manifest = read('package.json');
  const lock = read('package-lock.json');
  assert.equal(manifest.version, '0.0.1-rc.2');
  assert.equal(lock.version, '0.0.1-rc.2');
  assert.equal(lock.packages[''].version, '0.0.1-rc.2');
});
