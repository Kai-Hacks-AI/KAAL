import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

test('kaal-tests has an independent RC manifest', () => {
  const path = new URL('../../../../packages/kaal-tests/package.json', import.meta.url);
  const manifest = JSON.parse(readFileSync(path, 'utf8'));
  assert.equal(manifest.name, '@kaihacksai/kaal-tests');
  assert.equal(manifest.version, '0.0.1-rc.0');
  assert.notEqual(manifest.private, true);
  assert.equal(manifest.bin?.['kaal-tests'], 'skills/kaal-tests/scripts/kaal-tests.mts');
  for (const field of ['dependencies', 'optionalDependencies', 'peerDependencies', 'devDependencies']) {
    assert.deepEqual(Object.keys(manifest[field] ?? {}), []);
  }
});
