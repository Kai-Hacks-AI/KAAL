/*---
id: TC10
guid: 0397459f-ff47-43cc-8689-52307946f1d0
verifies: [ba9e067b-7fd6-49c3-8719-6b66f3ec2508]
---*/
import assert from 'node:assert/strict';
import { rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { json, nodeTarget, run, toolchain } from './fixtures/pick-pack.mjs';
import { setup } from './fixtures/source.mjs';

const typings = { name: '@types/node', version: '24.19.4' };

test('TC10 verifies REQ9: Pick supplies Node typings to a declared build', context => {
  const { work, command } = setup(context);
  const picked = command('pick', nodeTarget(work, 'uses-node'));
  assert.equal(picked.status, 0, picked.stderr || picked.stdout);
  const receipt = JSON.parse(picked.stdout);
  context.after(() => rmSync(join(receipt.dist, '..'), { recursive: true, force: true }));
  assert.deepEqual(receipt.build.typings, typings);
  const ran = run(process.execPath, [join(receipt.dist, 'runtime', 'index.js')]);
  assert.equal(ran.status, 0, ran.stderr);
  assert.equal(ran.stdout.trim(), 'function true');
});

test('TC10 verifies REQ9: a missing or mismatched typings package yields no successful receipt', context => {
  const { work, command } = setup(context);
  const source = nodeTarget(work, 'typings-negative');
  const rejected = (root, reason) => {
    const result = command('pick', source, '--compiler', root);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, reason);
    assert.doesNotMatch(result.stdout, /"handoff"/);
  };
  const accepted = command('pick', source, '--compiler', toolchain(work, 'toolchain-complete'));
  assert.equal(accepted.status, 0, accepted.stderr);
  const receipt = JSON.parse(accepted.stdout);
  context.after(() => rmSync(join(receipt.dist, '..'), { recursive: true, force: true }));
  assert.deepEqual(receipt.build.typings, typings);
  rejected(toolchain(work, 'typings-mismatched', root => {
    const manifestPath = join(root, '@types', 'node', 'package.json');
    writeFileSync(manifestPath, JSON.stringify({ ...json(manifestPath), version: '0.0.0' }));
  }), /typings version/i);
  rejected(toolchain(work, 'typings-missing', root => rmSync(join(root, '@types'), { recursive: true, force: true })), /typings is missing/i);
});

test('TC10 verifies REQ9: a project that declares its own types keeps them', context => {
  const { work, command } = setup(context);
  const source = nodeTarget(work, 'own-types');
  const configPath = join(source, 'tsconfig.json');
  const config = json(configPath);
  writeFileSync(configPath, JSON.stringify({ ...config, compilerOptions: { ...config.compilerOptions, types: [] } }));
  const result = command('pick', source);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /declared build failed/i);
  assert.doesNotMatch(result.stdout, /"handoff"/);
});
