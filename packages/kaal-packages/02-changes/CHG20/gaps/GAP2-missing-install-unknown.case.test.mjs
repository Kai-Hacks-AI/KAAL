/*---
id: TC43
guid: 947f635b-685c-473c-bf3a-b85534494f3d
verifies: [e142664d-25a2-460f-92e0-4545a2f7191a]
---*/
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { setup } from '../../../11-requirements/fixtures/pick-pack.mjs';

// A package that bundles a library, with or without the install that supplies it, and with or without a fault of its own.
function bundling(work, name, { installed = false, license = 'MIT' } = {}) {
  const root = join(work, name);
  mkdirSync(join(root, 'skills', 'demo', 'scripts'), { recursive: true });
  writeFileSync(join(root, 'skills', 'demo', 'SKILL.md'), '---\nname: demo\ndescription: A demo Skill.\n---\n\n# Demo\n');
  writeFileSync(join(root, 'skills', 'demo', 'scripts', 'cli.js'), '#!/usr/bin/env node\nconsole.log("ok");\n', { mode: 0o755 });
  writeFileSync(join(root, 'package.json'), JSON.stringify({
    name: 'unknown-fixture', version: '1.0.0', ...(license && { license }), bin: { demo: 'skills/demo/scripts/cli.js' }, files: ['skills/'],
    dependencies: { 'a-library': '1.0.0' }, bundleDependencies: ['a-library'],
  }));
  writeFileSync(join(root, 'README.md'), '# Unknown fixture\n');
  writeFileSync(join(root, 'LICENSE'), 'MIT fixture\n');
  if (installed) {
    mkdirSync(join(root, 'node_modules', 'a-library'), { recursive: true });
    writeFileSync(join(root, 'node_modules', 'a-library', 'package.json'), JSON.stringify({ name: 'a-library', version: '1.0.0', license: 'MIT' }));
  }
  return root;
}

test('TC43 verifies CHG20/GAP2: a bundled dependency that is not installed is UNKNOWN, named, with exit 2', context => {
  const { work, command } = setup(context);
  const run = command('pick', bundling(work, 'not-installed'));
  const report = JSON.parse(run.stdout);
  assert.equal(report.verdict, 'unknown');
  assert.equal(run.status, 2);
  assert.ok(report.unknown.some(entry => entry.includes('a-library')), 'the missing dependency is named');
  assert.deepEqual(report.findings, [], 'nothing is blamed on the package');
});

test('TC43 verifies CHG20/GAP2: an established fault wins over what could not be judged, and an installed package is judged as before', context => {
  const { work, command } = setup(context);
  const faulty = command('pick', bundling(work, 'faulty-and-not-installed', { license: '' }));
  const report = JSON.parse(faulty.stdout);
  assert.equal(report.verdict, 'needs-fix');
  assert.equal(faulty.status, 1);
  const installed = command('pick', bundling(work, 'installed', { installed: true }));
  assert.equal(JSON.parse(installed.stdout).verdict, 'ready-to-pack');
  assert.equal(installed.status, 0);
});
