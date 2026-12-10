/*---
id: TC14
guid: 1d42b81e-80b1-418b-9bc6-7688fb024a02
verifies: [42024b78-999a-4515-827d-e7516a5b775c]
---*/
// Permanent requirement Case: the package carries a README.md and ships the Skill it declares (skills/ in files, SKILL.md at the declared source). Reads only this package.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..');
const manifest = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'));

test('the package carries a README and ships the Skill it declares', () => {
  assert.ok(existsSync(join(pkg, 'README.md')), 'README.md exists');
  assert.ok(manifest.files.includes('skills/'), 'files lists skills/');
  assert.ok(existsSync(join(pkg, manifest.kaalBuild.skill.source, 'SKILL.md')), 'the declared Skill source has a SKILL.md');
});
