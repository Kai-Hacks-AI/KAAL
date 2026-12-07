/*---
id: TC49
guid: 2c1f6a36-cc2e-45c4-bcd1-4512d5cbcef6
verifies: [da2ed4fe-a287-4246-80bd-13c3c2c213e1]
---*/
import assert from 'node:assert/strict';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { setup } from '../../../11-requirements/fixtures/pick-pack.mjs';

function fixture(work, name, cases) {
  const root = join(work, name);
  mkdirSync(join(root, 'skills', 'demo', 'scripts'), { recursive: true });
  mkdirSync(join(root, '13-source'));
  writeFileSync(join(root, 'skills', 'demo', 'SKILL.md'), '---\nname: demo\ndescription: A demo Skill.\n---\n\n# Demo\n');
  writeFileSync(join(root, 'skills', 'demo', 'scripts', 'cli.js'), '#!/usr/bin/env node\nconsole.log("ok");\n', { mode: 0o755 });
  writeFileSync(join(root, '13-source', 'delivered.test.mjs'), "import { test } from 'node:test';\ntest('delivered intent', () => {});\n");
  writeFileSync(join(root, '13-source', 'development.test.mjs'), "import { test } from 'node:test';\ntest('development only', () => {});\n");
  writeFileSync(join(root, 'package.json'), JSON.stringify({
    name: 'selection-fixture', version: '1.0.0', license: 'MIT', bin: { demo: 'skills/demo/scripts/cli.js' }, files: ['skills/'],
    kaal: { selfCheck: { cases, location: 'skills/demo/selfcheck' } },
  }));
  writeFileSync(join(root, 'README.md'), '# Selection fixture\n');
  writeFileSync(join(root, 'LICENSE'), 'MIT fixture\n');
  return root;
}

test('TC49 verifies CHG20/GAP4: Pick ships the selected Cases at the declared location and no other test', context => {
  const { work, command } = setup(context);
  const run = command('pick', fixture(work, 'selected', ['13-source/delivered.test.mjs']));
  assert.equal(run.status, 0, run.stderr || run.stdout);
  const receipt = JSON.parse(run.stdout);
  context.after(() => rmSync(dirname(receipt.dist), { recursive: true, force: true }));
  const paths = receipt.files.map(file => file.path);
  assert.ok(paths.includes('skills/demo/selfcheck/delivered.test.mjs'), 'the selected Case ships at the location');
  assert.ok(!paths.some(path => path.includes('development.test.mjs')), 'a development-only test does not ship');
});

test('TC49 verifies CHG20/GAP4: a selected Case that does not exist is a finding', context => {
  const { work, command } = setup(context);
  const run = command('pick', fixture(work, 'missing', ['13-source/absent.test.mjs']));
  assert.equal(run.status, 1);
  assert.equal(JSON.parse(run.stdout).verdict, 'needs-fix');
});
