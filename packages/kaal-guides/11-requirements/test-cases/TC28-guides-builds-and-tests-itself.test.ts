/*---
id: TC28
guid: f9b9e1cb-a420-4cc1-8344-5ac529f9f740
verifies: [ea8f0edf-fc73-4388-96b1-048ac0ef5f03]
---*/
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const root = join(import.meta.dirname, '..', '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

test('REQ8: a lock file pins the exact compiler and Node types, and a build script compiles 13-source into dist', () => {
  assert.ok(existsSync(join(root, 'package-lock.json')), 'package-lock.json exists');
  const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'));
  for (const name of ['typescript', '@types/node']) {
    const wanted = pkg.devDependencies?.[name];
    assert.match(wanted ?? '', /^\d+\.\d+\.\d+$/, name + ' is an exact version in devDependencies');
    assert.equal(lock.packages?.['node_modules/' + name]?.version, wanted, name + ' is pinned by the lock file');
  }
  assert.match(pkg.scripts?.build ?? '', /\btsc\b.*--outDir dist\b/);
});

test('REQ8: the test script is plain node --test and discovery does not pick up the parameterised rules suite', () => {
  assert.equal(pkg.scripts?.test, 'node --test');
  const names = readdirSync(join(root, '13-source', 'skills', 'kaal-guides', 'scripts'));
  assert.ok(!names.some((n) => /(\.|-|_)test\.(c|m)?[jt]s$/.test(n) || /^test(-.*)?\.(c|m)?[jt]s$/.test(n)), 'no script in scripts/ matches default test discovery');
  assert.ok(names.includes('skill-rules.ts'), 'the rules suite is under a name discovery does not pick up');
});
