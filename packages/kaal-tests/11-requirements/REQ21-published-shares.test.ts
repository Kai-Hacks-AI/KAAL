/*---
id: TC706
guid: 37e04e9d-46f3-4583-a3fe-64ced9a2fdf3
verifies: [705614a1-6aa4-4818-b3b9-000c955a29a6]
---*/
// Pass criterion: package.json lists @kaihacksai/kaal-shares as an exact-version dependency, with no bundleDependencies and no file: or tarball specifier, and the package has no vendor folder.
// Target Case: lives in the enduring solution. Written first and RED: SHARES is bundled from vendor/ today.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..');
const manifest = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'));

test('REQ21: SHARES is a published dependency, not a vendored or bundled one', () => {
  const spec: string = manifest.dependencies?.['@kaihacksai/kaal-shares'] ?? '';
  assert.match(spec, /^\d+\.\d+\.\d+(-[0-9A-Za-z.]+)?$/, 'an exact version');
  assert.equal(manifest.bundleDependencies, undefined, 'nothing is bundled');
  assert.equal(manifest.bundledDependencies, undefined, 'nothing is bundled');
  assert.ok(!existsSync(join(pkg, 'vendor')), 'no vendored copy');
});
