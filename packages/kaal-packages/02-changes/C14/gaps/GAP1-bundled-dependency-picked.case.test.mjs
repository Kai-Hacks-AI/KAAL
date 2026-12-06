/*---
id: TC31
guid: 3c9d71a4-6f0e-4c52-b8a3-9e41d27c5a60
verifies: [5b0f2f83-2c9f-4d8a-9ac6-1d0e7a3b9f41]
---*/
import assert from 'node:assert/strict';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { install, json, npmRun, output, setup, target } from '../../../11-requirements/fixtures/pick-pack.mjs';

// A declared-build package that bundles a library, as BOOTS bundles SHARES. The library is installed in the source
// `node_modules` (as `npm ci` does) and named by a plain version in `bundleDependencies`.
function bundling(work, name) {
  const root = target(work, name, '#!/usr/bin/env node\nimport message from "@kaihacksai/bundled-fixture";\nconsole.log(message);\n');
  writeFileSync(join(root, '13-source', 'bundled.d.ts'), 'declare module "@kaihacksai/bundled-fixture" { const message: string; export default message; }\n');
  const manifestPath = join(root, 'package.json');
  writeFileSync(manifestPath, JSON.stringify({ ...json(manifestPath), dependencies: { '@kaihacksai/bundled-fixture': '1.0.0' }, bundleDependencies: ['@kaihacksai/bundled-fixture'] }));
  const library = join(root, 'node_modules', '@kaihacksai', 'bundled-fixture');
  mkdirSync(library, { recursive: true });
  writeFileSync(join(library, 'package.json'), JSON.stringify({ name: '@kaihacksai/bundled-fixture', version: '1.0.0', license: 'MIT', type: 'module', main: 'index.js' }));
  writeFileSync(join(library, 'index.js'), 'export default "from the bundled library";\n');
  writeFileSync(join(library, 'AGENTS.md'), '# The bundled library\n');
  return root;
}

test('TC31 verifies CHG14/GAP1: Pick carries the dependency a declared-build package bundles, and the installed package runs with it', context => {
  const { work, command, toolTarball } = setup(context);
  const source = bundling(work, 'bundling');
  const result = command('pick', source);
  assert.equal(result.status, 0, result.stderr || result.stdout);
  const receipt = JSON.parse(result.stdout);
  context.after(() => rmSync(join(receipt.dist, '..'), { recursive: true, force: true }));
  const paths = receipt.files.map(file => file.path);
  for (const file of ['package.json', 'index.js', 'AGENTS.md']) {
    assert.ok(paths.includes(`node_modules/@kaihacksai/bundled-fixture/${file}`), `the bundled library's ${file} is selected`);
  }

  const packed = output(command('pack', receipt.handoff, '--tool-tarball', toolTarball));
  const consumer = join(work, 'consumer');
  install(packed.tarball, consumer);
  const run = npmRun(['exec', '--offline', '--', 'declared-build-fixture'], consumer);
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.stdout.trim(), 'from the bundled library');
});
