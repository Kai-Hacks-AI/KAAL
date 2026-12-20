/*---
id: TC40
guid: 3830d570-b28c-4076-a3e3-683133066103
verifies: [c7670948-b224-4c26-a728-6be141807961]
---*/
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { install, output, run, report } from '../../../11-requirements/fixtures/pick-pack.ts';
import { setup } from '../../../11-requirements/fixtures/source.ts';

// A single-Skill package that bundles a library its Skill imports. The library sits in the source node_modules, as npm ci puts it.
function bundling(work) {
  const root = join(work, 'bundling');
  mkdirSync(join(root, 'skills', 'demo', 'scripts'), { recursive: true });
  writeFileSync(join(root, 'package.json'), JSON.stringify({
    name: 'bundling-skill-fixture',
    version: '1.0.0',
    license: 'MIT',
    type: 'module',
    bin: { 'bundling-skill-fixture': 'skills/demo/scripts/cli.js' },
    files: ['skills/'],
    dependencies: { '@kaihacksai/bundled-fixture': '1.0.0' },
    bundleDependencies: ['@kaihacksai/bundled-fixture'],
  }));
  writeFileSync(join(root, 'README.md'), '# Bundling Skill fixture\n');
  writeFileSync(join(root, 'LICENSE'), 'MIT fixture\n');
  writeFileSync(join(root, 'skills', 'demo', 'SKILL.md'), '---\nname: demo\ndescription: A demo Skill.\n---\n\n# Demo\n');
  writeFileSync(join(root, 'skills', 'demo', 'scripts', 'cli.js'), '#!/usr/bin/env node\nimport message from "@kaihacksai/bundled-fixture";\nconsole.log(message);\n', { mode: 0o755 });
  const library = join(root, 'node_modules', '@kaihacksai', 'bundled-fixture');
  mkdirSync(library, { recursive: true });
  writeFileSync(join(library, 'package.json'), JSON.stringify({ name: '@kaihacksai/bundled-fixture', version: '1.0.0', license: 'MIT', type: 'module', main: 'index.js' }));
  writeFileSync(join(library, 'index.js'), 'export default "from the bundled library";\n');
  return root;
}

test('TC40 verifies CHG19/GAP2: a bundled dependency of a single-Skill package travels inside the Skill and the Skill copied alone runs', context => {
  const { work, command, toolTarball } = setup(context);
  const result = command('pick', bundling(work));
  assert.equal(result.status, 0, result.stderr || result.stdout);
  const receipt = report(result.stdout);
  context.after(() => rmSync(dirname(receipt.dist), { recursive: true, force: true }));
  const paths = receipt.files.map(file => file.path);
  assert.ok(paths.includes('skills/demo/node_modules/@kaihacksai/bundled-fixture/package.json'), 'the dependency is selected inside the Skill');
  assert.ok(!paths.some(path => path.startsWith('node_modules/')), 'nothing of it stays at the package level');

  const packed = output(command('pack', receipt.handoff, '--tool-tarball', toolTarball));
  const consumer = join(work, 'consumer');
  install(packed.tarball, consumer);
  const installed = join(consumer, 'node_modules', 'bundling-skill-fixture', 'skills', 'demo');
  const alone = join(work, 'copied-alone', 'demo');
  mkdirSync(dirname(alone), { recursive: true });
  cpSync(installed, alone, { recursive: true });
  const ran = run(process.execPath, [join(alone, 'scripts', 'cli.js')], alone);
  assert.equal(ran.status, 0, ran.stderr);
  assert.equal(ran.stdout.trim(), 'from the bundled library');
});
