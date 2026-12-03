import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

for (const name of ['tests', 'controls', 'guards']) {
  test(`kaal-${name} has its independent RC manifest`, () => {
    const path = new URL(`../../../../packages/kaal-${name}/package.json`, import.meta.url);
    const manifest = JSON.parse(readFileSync(path, 'utf8'));
    assert.equal(manifest.name, `@kaihacksai/kaal-${name}`);
    assert.equal(manifest.version, '0.0.1-rc.0');
    assert.notEqual(manifest.private, true);
    for (const field of ['dependencies', 'optionalDependencies', 'peerDependencies', 'devDependencies']) {
      for (const dependency of Object.keys(manifest[field] ?? {})) {
        assert.doesNotMatch(dependency, /^(?:@kaihacksai\/)?kaal-(?:tests|controls|guards)$/);
      }
    }
  });
}
