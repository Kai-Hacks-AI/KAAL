/*---
id: TC49
guid: 4f3ba55b-0448-4766-a9eb-674c5589d774
verifies: [8916714f-9d97-4dd2-beea-2978e18f68b4]
---*/
// Change Case of CHG14: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const pkg = JSON.parse(readFileSync(new URL('../../../package.json', import.meta.url), 'utf8'));
const lockUrl = new URL('../../../package-lock.json', import.meta.url);

test('TC49 verifies GAP1: a lock file pins the exact compiler and Node types, and a build script compiles 13-source into dist', () => {
  assert.ok(existsSync(lockUrl), 'package-lock.json exists');
  const lock = JSON.parse(readFileSync(lockUrl, 'utf8'));
  for (const name of ['typescript', '@types/node']) {
    const wanted = pkg.devDependencies?.[name];
    assert.match(wanted ?? '', /^\d+\.\d+\.\d+$/, name + ' is an exact version in devDependencies');
    assert.equal(lock.packages?.['node_modules/' + name]?.version, wanted, name + ' is pinned by the lock file');
  }
  assert.match(pkg.scripts?.build ?? '', /\btsc\b.*--outDir dist\b/);
});
