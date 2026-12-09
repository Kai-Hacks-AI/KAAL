/*---
id: TC20
guid: f9571141-05aa-4105-b283-fbc4cbee3a18
verifies: [961b3674-f5b0-44de-92fa-706f950db0e9]
---*/
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');
const manifest = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'));

test('GAP1: the command is built from TypeScript source, not shipped as written', () => {
  assert.ok(manifest.kaalBuild, 'a build is declared');
  assert.ok(existsSync(join(pkg, '13-source', 'skills', 'kaal-guides', 'scripts', 'kaal-guides.ts')), 'the source is TypeScript');
  const scripts = existsSync(join(pkg, 'skills', 'kaal-guides', 'scripts')) ? readdirSync(join(pkg, 'skills', 'kaal-guides', 'scripts')) : [];
  assert.deepEqual(scripts.filter((f) => f.endsWith('.mjs')), [], 'no hand-written script ships from skills/');
});
