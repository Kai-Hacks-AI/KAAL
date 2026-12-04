/*---
id: T8
guid: 6613a3c0-5e43-45cd-bcc3-b84180b6dac5
verifies: [c25fb1fd-2820-479b-b5b7-3064fa24d034]
---*/
import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { install, json, npmRun, output, setup, target } from './fixtures/pick-pack.mjs';

const compiler = { name: 'typescript', version: '5.9.3' };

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

test('T8 verifies REQ7: Pick refuses a missing or mismatched toolchain and a failed build', context => {
  const { work, command } = setup(context);
  const targetRoot = target(work, 'valid');
  const invalid = target(work, 'invalid', 'const result: string = 42;\n');
  const sourceRoot = join(work, 'packaging-source');
  const parts = json(join(sourceRoot, 'package.json')).bundleDependencies;
  const toolchain = (name, edit) => {
    const root = join(work, name);
    mkdirSync(root);
    if (edit) {
      for (const part of parts) cpSync(join(sourceRoot, 'node_modules', part), join(root, part), { recursive: true });
      edit(root);
    }
    return root;
  };
  const pickWith = (source, root) => command('pick', source, '--compiler', root);
  const rejected = (result, reason) => {
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, reason);
    assert.doesNotMatch(result.stdout, /"handoff"/);
  };
  rejected(command('pick', invalid), /declared build failed/i);
  const accepted = pickWith(targetRoot, toolchain('toolchain-matching', () => {}));
  assert.equal(accepted.status, 0, accepted.stderr);
  const receipt = JSON.parse(accepted.stdout);
  context.after(() => rmSync(join(receipt.dist, '..'), { recursive: true, force: true }));
  assert.deepEqual(receipt.build.compiler, compiler);
  rejected(pickWith(targetRoot, toolchain('toolchain-empty')), /compiler is missing/i);
  for (const part of parts) {
    const mismatched = toolchain(`toolchain-mismatched-${part.replace('/', '-')}`, root => {
      const manifestPath = join(root, part, 'package.json');
      writeFileSync(manifestPath, JSON.stringify({ ...json(manifestPath), version: '0.0.0' }));
    });
    rejected(pickWith(targetRoot, mismatched), /version/i);
    const missing = toolchain(`toolchain-missing-${part.replace('/', '-')}`, root => rmSync(join(root, part), { recursive: true, force: true }));
    rejected(pickWith(targetRoot, missing), /is missing/i);
  }
  rejected(pickWith(targetRoot, join(work, 'no-such-toolchain')), /is missing/i);
});
