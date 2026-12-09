/*---
id: TC30
guid: 7e71bbb6-bd96-4ab1-b21c-2c31387edab9
verifies: [8e65987e-4ff3-4a61-8c4b-4444cc009d8d]
---*/
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { json, npmRun } from '../../../11-requirements/fixtures/pick-pack.ts';
import { setup } from '../../../11-requirements/fixtures/source.ts';

// The installed tool is what a consumer gets: PACKAGES installed from its own tarball, offline, beside nothing else.
test('TC30 verifies CHG13/GAP1: the installed PACKAGES is valid for npm ls and carries its KAAL libraries bundled by plain version', context => {
  const { consumer, installed } = setup(context);
  assert.equal(npmRun(['ls', '--all'], consumer).status, 0, 'npm ls reports no problem for the installed tool');
  assert.deepEqual(readdirSync(join(consumer, 'node_modules', '@kaihacksai')), ['kaal-packages'], 'no KAAL package is installed beside it');

  // The installed tool is the built single-Skill package (REQ17): the KAAL libraries it uses are carried inside its Skill.
  const carried = join(installed, 'skills', 'kaal-packages', 'node_modules', '@kaihacksai');
  const kaal = existsSync(carried) ? readdirSync(carried) : [];
  assert.ok(kaal.length > 0, 'PACKAGES uses a KAAL library: SHARES');
  for (const name of kaal) {
    const manifest = json(join(carried, name, 'package.json'));
    assert.match(manifest.version, /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/, `${name} is named by a plain version, not by a path`);
  }
});
