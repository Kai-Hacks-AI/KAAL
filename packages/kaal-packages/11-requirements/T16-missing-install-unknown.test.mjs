/*---
id: TC46
guid: 7d7d8545-6500-4c8f-9313-adcc2dac6022
verifies: [bea9f707-c713-4098-ab0b-95c21f7b5d9f]
---*/
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { setup } from './fixtures/pick-pack.mjs';

function bundling(work, license) {
  const root = join(work, `bundling-${license ? 'licensed' : 'unlicensed'}`);
  mkdirSync(join(root, 'skills', 'demo', 'scripts'), { recursive: true });
  writeFileSync(join(root, 'skills', 'demo', 'SKILL.md'), '---\nname: demo\ndescription: A demo Skill.\n---\n\n# Demo\n');
  writeFileSync(join(root, 'skills', 'demo', 'scripts', 'cli.js'), '#!/usr/bin/env node\nconsole.log("ok");\n', { mode: 0o755 });
  writeFileSync(join(root, 'package.json'), JSON.stringify({
    name: 'unknown-target-fixture', version: '1.0.0', ...(license && { license }), bin: { demo: 'skills/demo/scripts/cli.js' }, files: ['skills/'],
    dependencies: { 'a-library': '1.0.0' }, bundleDependencies: ['a-library'],
  }));
  writeFileSync(join(root, 'README.md'), '# Unknown target fixture\n');
  writeFileSync(join(root, 'LICENSE'), 'MIT fixture\n');
  return root;
}

test('TC46 verifies REQ19: a package whose bundled dependency is not installed is UNKNOWN, and an established fault still wins', context => {
  const { work, command } = setup(context);
  const unknown = command('pick', bundling(work, 'MIT'));
  assert.equal(JSON.parse(unknown.stdout).verdict, 'unknown');
  assert.equal(unknown.status, 2);
  const faulty = command('pick', bundling(work, ''));
  assert.equal(JSON.parse(faulty.stdout).verdict, 'needs-fix');
  assert.equal(faulty.status, 1);
});
