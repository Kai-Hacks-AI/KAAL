/*---
id: TC87
guid: c082391f-d742-456b-818b-37b0af0b63fd
verifies: [ee524597-9875-46b7-952d-0a4347108564, eb2fe26f-4f94-47f7-9134-ad456c53db27]
---*/
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url).pathname;
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'));

for (const name of ['@kaihacksai/kaal-shares', '@kaihacksai/kaal-hosts']) {
  const short = name.split('/')[1];
  test('GAP: ' + short + ' is a published dependency, not vendored or bundled', () => {
    const version = manifest.dependencies?.[name];
    assert.match(version ?? '', /^\d+\.\d+\.\d+(-[\w.]+)?$/, 'a plain published version');
    assert.ok(!manifest.bundleDependencies?.includes(name) && !manifest.bundledDependencies?.includes(name), 'not bundled');
    const entry = lock.packages?.['node_modules/' + name];
    assert.match(entry?.resolved ?? '', /^https:\/\/registry\.npmjs\.org\//, 'resolved from the npm registry');
    assert.equal(entry?.version, version, 'the lock resolves the declared version');
    assert.ok(!existsSync(join(root, 'vendor', name.replace('@', '').replace('/', '-') + '-' + version + '.tgz')), 'no vendored tarball');
  });
}
