/*---
id: TC29
guid: fb070002-e04a-42d2-9fea-d71d78d8c873
verifies: [b57ad6b5-1da2-4a7e-9b70-f4827314956f]
---*/
// Change Case of CHG7: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const root = join(import.meta.dirname, '..', '..', '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

test('GAP2: a lock pins the exact compiler and Node types and a build script compiles 13-source into dist', () => {
  assert.ok(existsSync(join(root, 'package-lock.json')));
  const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'));
  for (const name of ['typescript', '@types/node']) {
    const wanted = pkg.devDependencies?.[name];
    assert.match(wanted ?? '', /^\d+\.\d+\.\d+$/, name + ' is exact in devDependencies');
    assert.equal(lock.packages?.['node_modules/' + name]?.version, wanted);
  }
  assert.match(pkg.scripts?.build ?? '', /\btsc\b.*--outDir dist\b/);
});
