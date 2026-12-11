/*---
id: TC41
guid: 6a14068a-c980-49cc-a2a4-f974e1ebc923
verifies: [0e603435-9e31-4ee3-8be1-b9b3ab42c0cb]
---*/
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { install, output, run, report } from './fixtures/pick-pack.ts';
import { setup } from './fixtures/source.ts';

// A single-Skill package. Its Skill imports a library the package bundles. The package root holds only essential metadata,
// and one stray runtime file sits outside the Skill.
function distributing(work) {
  const root = join(work, 'distributing');
  mkdirSync(join(root, 'skills', 'demo', 'scripts'), { recursive: true });
  writeFileSync(join(root, 'package.json'), JSON.stringify({
    name: 'distributing-skill-fixture',
    version: '1.0.0',
    license: 'MIT',
    type: 'module',
    bin: { 'distributing-skill-fixture': 'skills/demo/scripts/cli.js' },
    files: ['skills/', 'AGENTS.md', 'stray.js'],
    dependencies: { '@kaihacksai/bundled-fixture': '1.0.0' },
    bundleDependencies: ['@kaihacksai/bundled-fixture'],
  }));
  writeFileSync(join(root, 'README.md'), '# Distributing Skill fixture\n');
  writeFileSync(join(root, 'LICENSE'), 'MIT fixture\n');
  writeFileSync(join(root, 'AGENTS.md'), '# Guidance for agents\n');
  writeFileSync(join(root, 'stray.js'), 'export {};\n');
  writeFileSync(join(root, 'skills', 'demo', 'SKILL.md'), '---\nname: demo\ndescription: A demo Skill.\n---\n\n# Demo\n');
  writeFileSync(join(root, 'skills', 'demo', 'scripts', 'cli.js'), '#!/usr/bin/env node\nimport message from "@kaihacksai/bundled-fixture";\nconsole.log(message);\n', { mode: 0o755 });
  const library = join(root, 'node_modules', '@kaihacksai', 'bundled-fixture');
  mkdirSync(library, { recursive: true });
  writeFileSync(join(library, 'package.json'), JSON.stringify({ name: '@kaihacksai/bundled-fixture', version: '1.0.0', license: 'MIT', type: 'module', main: 'index.js' }));
  writeFileSync(join(library, 'index.js'), 'export default "from the bundled library";\n');
  return root;
}

test('TC41 verifies REQ17: a single-Skill package carries its bundled library inside the Skill, names what lies outside it, and the Skill copied alone runs', context => {
  const { work, command, toolTarball } = setup(context);
  const result = command('pick', distributing(work));
  assert.equal(result.status, 0, result.stderr || result.stdout);
  const receipt = report(result.stdout);
  context.after(() => rmSync(dirname(receipt.dist), { recursive: true, force: true }));
  const paths = receipt.files.map(file => file.path);
  assert.ok(paths.includes('skills/demo/node_modules/@kaihacksai/bundled-fixture/package.json'), 'the library is inside the Skill');
  assert.ok(!paths.some(path => path.startsWith('node_modules/')), 'nothing of it stays at the package level');
  assert.deepEqual(receipt.distribution.outside, ['stray.js'], 'package-root AGENTS.md is essential, a stray runtime file is named');
  assert.equal(receipt.verdict, 'ready-to-pack', 'detecting does not turn the package back');

  const packed = output(command('pack', receipt.handoff, '--tool-tarball', toolTarball));
  const consumer = join(work, 'consumer');
  install(packed.tarball, consumer);
  const alone = join(work, 'copied-alone', 'demo');
  mkdirSync(dirname(alone), { recursive: true });
  cpSync(join(consumer, 'node_modules', 'distributing-skill-fixture', 'skills', 'demo'), alone, { recursive: true });
  const ran = run(process.execPath, [join(alone, 'scripts', 'cli.js')], alone);
  assert.equal(ran.status, 0, ran.stderr);
  assert.equal(ran.stdout.trim(), 'from the bundled library');
});
