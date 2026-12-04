/*---
id: T8
guid: 6613a3c0-5e43-45cd-bcc3-b84180b6dac5
verifies: [c25fb1fd-2820-479b-b5b7-3064fa24d034]
---*/
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { install, json, npmRun, output, setup } from './fixtures/pick-pack.mjs';

const compiler = { name: 'typescript', version: '5.9.3' };

function target(work, name, source = '#!/usr/bin/env node\nimport { result } from "./message.ts";\nconsole.log(result);\n') {
  const root = join(work, name);
  mkdirSync(join(root, '13-source'), { recursive: true });
  writeFileSync(join(root, 'package.json'), JSON.stringify({
    name: 'declared-build-fixture',
    version: '1.0.0',
    license: 'MIT',
    type: 'module',
    bin: { 'declared-build-fixture': 'runtime/index.js' },
    files: ['runtime/'],
    kaalBuild: { language: 'typescript', project: 'tsconfig.json', output: 'runtime' },
  }));
  writeFileSync(join(root, 'README.md'), '# Declared build fixture\n');
  writeFileSync(join(root, 'LICENSE'), 'MIT fixture\n');
  writeFileSync(join(root, '13-source', 'index.ts'), source);
  writeFileSync(join(root, '13-source', 'message.ts'), 'export const result: string = "compiled fixture";\n');
  writeFileSync(join(root, 'tsconfig.json'), JSON.stringify({
    compilerOptions: { module: 'NodeNext', target: 'ES2022', rootDir: '13-source', strict: true },
    include: ['13-source/**/*.ts'],
  }));
  return root;
}

test('T8 verifies REQ7: Pick executes the declared build and emits repeatable runnable JavaScript', context => {
  const { work, command, toolTarball } = setup(context);
  const picked = [];
  for (const name of ['first', 'second']) {
    const source = target(work, name);
    assert.equal(existsSync(join(source, 'node_modules')), false);
    const result = command('pick', source);
    assert.equal(result.status, 0, result.stderr || result.stdout);
    const receipt = JSON.parse(result.stdout);
    context.after(() => rmSync(join(receipt.dist, '..'), { recursive: true, force: true }));
    assert.deepEqual(receipt.build.compiler, compiler);
    assert.deepEqual(receipt.files.map(file => file.path), ['LICENSE', 'README.md', 'package.json', 'runtime/index.js', 'runtime/message.js']);
    assert.match(readFileSync(join(receipt.dist, 'runtime/index.js'), 'utf8'), /from ["']\.\/message\.js["']/);
    assert.equal(existsSync(join(source, 'runtime')), false);
    picked.push(receipt);
  }
  assert.equal(picked[0].contentIntegrity, picked[1].contentIntegrity);
  assert.deepEqual(readFileSync(join(picked[0].dist, 'runtime/index.js')), readFileSync(join(picked[1].dist, 'runtime/index.js')));
  const packed = output(command('pack', picked[0].handoff, '--tool-tarball', toolTarball));
  const consumer = join(work, 'consumer');
  install(packed.tarball, consumer);
  const run = npmRun(['exec', '--offline', '--', 'declared-build-fixture'], consumer);
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.stdout.trim(), 'compiled fixture');
});

test('T8 verifies REQ7: Pick refuses a missing or mismatched tool compiler and a failed build', context => {
  const { work, installed, command } = setup(context);
  const targetRoot = target(work, 'valid');
  const invalid = target(work, 'invalid', 'const result: string = 42;\n');
  const rejected = (source, reason) => {
    const result = command('pick', source);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, reason);
    assert.doesNotMatch(result.stdout, /"handoff"/);
  };
  rejected(invalid, /declared build failed/i);
  const compilerRoot = join(installed, 'node_modules', 'typescript');
  const manifestPath = join(compilerRoot, 'package.json');
  writeFileSync(manifestPath, JSON.stringify({ ...json(manifestPath), version: '0.0.0' }));
  rejected(targetRoot, /compiler version/i);
  renameSync(compilerRoot, join(work, 'removed-compiler'));
  rejected(targetRoot, /compiler is missing/i);
});
