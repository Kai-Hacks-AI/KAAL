/*---
id: TC30
guid: 7e71bbb6-bd96-4ab1-b21c-2c31387edab9
verifies: [8e65987e-4ff3-4a61-8c4b-4444cc009d8d]
---*/
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { json, npmRun } from '../../../11-requirements/fixtures/pick-pack.mjs';
import { setup } from '../../../11-requirements/fixtures/source.mjs';

// The installed tool is what a consumer gets: PACKAGES installed from its own tarball, offline, beside nothing else.
test('TC30 verifies CHG13/GAP1: the installed PACKAGES is valid for npm ls and carries its KAAL libraries bundled by plain version', context => {
  const { consumer, installed } = setup(context);
  assert.equal(npmRun(['ls', '--all'], consumer).status, 0, 'npm ls reports no problem for the installed tool');
  assert.deepEqual(readdirSync(join(consumer, 'node_modules', '@kaihacksai')), ['kaal-packages'], 'no KAAL package is installed beside it');

  const manifest = json(join(installed, 'package.json'));
  const kaal = Object.entries(manifest.dependencies ?? {}).filter(([name]) => name.startsWith('@kaihacksai/'));
  assert.ok(kaal.length > 0, 'PACKAGES uses a KAAL library: SHARES');
  for (const [name, spec] of kaal) {
    assert.match(spec, /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/, `${name} is named by a plain version, not by a path`);
    assert.ok(manifest.bundleDependencies?.includes(name), `${name} is bundled`);
    assert.ok(existsSync(join(installed, 'node_modules', name, 'package.json')), `${name} is installed inside the package`);
  }
});
