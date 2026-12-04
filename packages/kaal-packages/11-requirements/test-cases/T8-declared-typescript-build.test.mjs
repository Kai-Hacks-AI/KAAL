/*---
id: T8
guid: 6613a3c0-5e43-45cd-bcc3-b84180b6dac5
verifies: [c25fb1fd-2820-479b-b5b7-3064fa24d034]
---*/
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import { install, npmRun, output, setup } from './fixtures/pick-pack.mjs';

const compiler = { name: 'typescript', version: '5.9.3' };

function target(work, name, declared = compiler, source = '#!/usr/bin/env node\nconst result: string = "compiled fixture";\nconsole.log(result);\n') {
  const root = join(work, name);
  mkdirSync(join(root, '13-source'), { recursive: true });
  writeFileSync(join(root, 'package.json'), JSON.stringify({
    name: 'declared-build-fixture',
    version: '1.0.0',
    license: 'MIT',
    type: 'module',
    bin: { 'declared-build-fixture': 'runtime/index.js' },
    files: ['runtime/'],
    kaalBuild: { compiler: declared, project: 'tsconfig.json', output: 'runtime' },
  }));
  writeFileSync(join(root, 'README.md'), '# Declared build fixture\n');
  writeFileSync(join(root, 'LICENSE'), 'MIT fixture\n');
  writeFileSync(join(root, '13-source', 'index.ts'), source);
  writeFileSync(join(root, 'tsconfig.json'), JSON.stringify({
    compilerOptions: { module: 'NodeNext', target: 'ES2022', rootDir: '13-source', strict: true },
    include: ['13-source/**/*.ts'],
  }));
  return root;
}

function installCompiler(source, archive) {
  const installed = npmRun(['install', '--offline', '--ignore-scripts', '--no-save', '--package-lock=false', archive], source);
  assert.equal(installed.status, 0, installed.stderr);
}

test('T8 verifies REQ7: Pick executes the declared build and emits repeatable runnable JavaScript', { skip: !process.env.KAAL_TYPESCRIPT_TARBALL && 'Set KAAL_TYPESCRIPT_TARBALL to the pinned TypeScript archive' }, context => {
  const archive = resolve(process.env.KAAL_TYPESCRIPT_TARBALL);
  const { work, command, toolTarball } = setup(context);
  const picked = [];
  for (const name of ['first', 'second']) {
    const source = target(work, name);
    installCompiler(source, archive);
    const result = command('pick', source);
    assert.equal(result.status, 0, result.stderr || result.stdout);
    const receipt = JSON.parse(result.stdout);
    context.after(() => rmSync(join(receipt.dist, '..'), { recursive: true, force: true }));
    assert.deepEqual(receipt.build.compiler, compiler);
    assert.deepEqual(receipt.files.map(file => file.path), ['LICENSE', 'README.md', 'package.json', 'runtime/index.js']);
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

test('T8 verifies REQ7: Pick refuses missing, wrong or failing compilers and has no successful receipt', { skip: !process.env.KAAL_TYPESCRIPT_TARBALL && 'Set KAAL_TYPESCRIPT_TARBALL to the pinned TypeScript archive' }, context => {
  const archive = resolve(process.env.KAAL_TYPESCRIPT_TARBALL);
  const { work, command } = setup(context);
  const missing = target(work, 'missing');
  const wrong = target(work, 'wrong', { ...compiler, version: '0.0.0' });
  installCompiler(wrong, archive);
  const invalid = target(work, 'invalid', compiler, 'const result: string = 42;\n');
  installCompiler(invalid, archive);
  for (const [source, reason] of [[missing, /compiler is not installed/i], [wrong, /compiler version/i], [invalid, /declared build failed/i]]) {
    const result = command('pick', source);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, reason);
    assert.doesNotMatch(result.stdout, /"handoff"/);
  }
});
