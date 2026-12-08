/*---
id: TC37
guid: 0d77dff7-2f9c-4999-a687-37f6b832c9cf
verifies: [d3d5a697-a670-4377-84f4-5bb74f58606c]
---*/
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { install, npmRun, output } from '../../../11-requirements/fixtures/pick-pack.mjs';
import { setup } from '../../../11-requirements/fixtures/source.mjs';

// A declared-build package whose TypeScript lives only in the declared Skill folder, as SHARES and BOOTS will keep their command and library.
// The project compile leaves the Skill out, so it has no input of its own.
function skillOnly(work, name, { project = true } = {}) {
  const root = join(work, name);
  const skill = join(root, '13-source', 'skills', 'demo');
  mkdirSync(join(skill, 'scripts'), { recursive: true });
  mkdirSync(join(skill, 'libs'));
  writeFileSync(join(root, 'package.json'), JSON.stringify({
    name: 'skill-only-fixture',
    version: '1.0.0',
    license: 'MIT',
    type: 'module',
    bin: { 'skill-only-fixture': 'skills/demo/scripts/cli.js' },
    files: ['skills/'],
    kaalBuild: { language: 'typescript', project: 'tsconfig.json', output: 'dist', skill: { name: 'demo', source: '13-source/skills/demo' } },
  }));
  writeFileSync(join(root, 'README.md'), '# Skill only fixture\n');
  writeFileSync(join(root, 'LICENSE'), 'MIT fixture\n');
  writeFileSync(join(skill, 'SKILL.md'), '---\nname: demo\ndescription: A demo Skill.\n---\n\n# Demo\n');
  writeFileSync(join(skill, 'libs', 'index.ts'), 'export const message: string = "from the skill library";\n');
  writeFileSync(join(skill, 'scripts', 'cli.ts'), '#!/usr/bin/env node\nimport { message } from "../libs/index.ts";\nconsole.log(message);\n');
  writeFileSync(join(root, 'tsconfig.json'), JSON.stringify({
    compilerOptions: { module: 'NodeNext', target: 'ES2022', rootDir: '13-source', strict: true },
    include: ['13-source/**/*.ts'],
    exclude: project ? ['13-source/skills'] : [],
  }));
  return root;
}

test('TC37 verifies CHG18/GAP1: Pick carries a Skill that holds all the TypeScript, and the installed package runs through its bin in the Skill', context => {
  const { work, command, toolTarball } = setup(context);
  const result = command('pick', skillOnly(work, 'skill-only'));
  assert.equal(result.status, 0, result.stderr || result.stdout);
  const receipt = JSON.parse(result.stdout);
  context.after(() => rmSync(join(receipt.dist, '..'), { recursive: true, force: true }));
  const paths = receipt.files.map(file => file.path);
  for (const file of ['skills/demo/SKILL.md', 'skills/demo/libs/index.js', 'skills/demo/scripts/cli.js']) assert.ok(paths.includes(file), `${file} is selected`);
  assert.ok(!paths.some(path => /(?<!\.d)\.ts$/.test(path)), 'no TypeScript source is selected');

  const packed = output(command('pack', receipt.handoff, '--tool-tarball', toolTarball));
  const consumer = join(work, 'consumer');
  install(packed.tarball, consumer);
  const run = npmRun(['exec', '--offline', '--', 'skill-only-fixture'], consumer);
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.stdout.trim(), 'from the skill library');
});

test('TC37 verifies CHG18/GAP1: the refusals stay, a build that emits nothing at all and a Skill folder that already exists yield no receipt', context => {
  const { work, command } = setup(context);
  const nothing = skillOnly(work, 'nothing');
  rmSync(join(nothing, '13-source', 'skills', 'demo', 'libs'), { recursive: true });
  rmSync(join(nothing, '13-source', 'skills', 'demo', 'scripts'), { recursive: true });
  const empty = command('pick', nothing);
  assert.notEqual(empty.status, 0, 'a build that emits no JavaScript anywhere is refused');
  assert.doesNotMatch(empty.stdout, /"handoff"/);

  const existing = skillOnly(work, 'existing');
  cpSync(join(existing, '13-source', 'skills', 'demo'), join(existing, 'skills', 'demo'), { recursive: true });
  const refused = command('pick', existing);
  assert.notEqual(refused.status, 0, 'a Skill folder that already exists in the package is refused');
  assert.doesNotMatch(refused.stdout, /"handoff"/);
});
