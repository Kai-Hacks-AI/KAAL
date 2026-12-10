/*---
id: TC15
guid: db001c8c-316d-4df2-9ae7-5fc115c28fae
verifies: [99faf7d3-5d3e-4169-9b81-7d1ce27f25dc]
---*/
// Change Case of CHG8 (dies with the Change): the command's source sits in the Skill's scripts, bin names the shipped path under skills/kaal-releases/scripts/, and files ships no dist/. Reads only this package. RED until the DO.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');
const manifest = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'));

test('the command is part of the Skill', () => {
  assert.equal(manifest.bin['kaal-releases'], 'skills/kaal-releases/scripts/kaal-releases.js');
  assert.ok(existsSync(join(pkg, '13-source', 'skills', 'kaal-releases', 'scripts', 'kaal-releases.ts')), 'the source is in the Skill scripts');
  assert.ok(!existsSync(join(pkg, '13-source', 'kaal-releases.ts')), 'no copy outside the Skill');
  assert.ok(!manifest.files.includes('dist/'), 'files ships no dist/');
});
