/*---
id: TC13
guid: b9dbd32b-877c-4c04-bdd9-486405ebc6f9
verifies: [9fac6d4e-aa76-43c2-baf4-e0f21f32accf]
---*/
// Change Case of CHG7 (dies with the Change): the package has a README.md, lists skills/ in `files`, and the Skill it declares in kaalBuild.skill has a SKILL.md at its source. Reads only this package. RED until the DO.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');
const manifest = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'));

test('the package has a README and ships the Skill it declares', () => {
  assert.ok(existsSync(join(pkg, 'README.md')), 'README.md exists');
  assert.ok(manifest.files.includes('skills/'), 'files lists skills/');
  assert.ok(existsSync(join(pkg, manifest.kaalBuild.skill.source, 'SKILL.md')), 'the declared Skill source has a SKILL.md');
});
