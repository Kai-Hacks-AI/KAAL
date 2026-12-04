/*---
id: T10
guid: 0397459f-ff47-43cc-8689-52307946f1d0
verifies: [ba9e067b-7fd6-49c3-8719-6b66f3ec2508]
---*/
import assert from 'node:assert/strict';
import { rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { installVariant, json, nodeTarget, run, setup } from './fixtures/pick-pack.mjs';

const typings = { name: '@types/node', version: '24.19.4' };

test('T10 verifies REQ9: Pick supplies Node typings to a declared build', context => {
  const { work, command, toolTarball } = setup(context);
  const picked = command('pick', nodeTarget(work, 'uses-node'));
  assert.equal(picked.status, 0, picked.stderr || picked.stdout);
  const receipt = JSON.parse(picked.stdout);
  context.after(() => rmSync(join(receipt.dist, '..'), { recursive: true, force: true }));
  assert.deepEqual(receipt.build.typings, typings);
  const ran = run(process.execPath, [join(receipt.dist, 'runtime', 'index.js')]);
  assert.equal(ran.status, 0, ran.stderr);
  assert.equal(ran.stdout.trim(), 'function true');

  const mismatched = installVariant(work, toolTarball, 'typings-mismatched', root => {
    const manifestPath = join(root, 'node_modules', '@types', 'node', 'package.json');
    writeFileSync(manifestPath, JSON.stringify({ ...json(manifestPath), version: '0.0.0' }));
  });
  const wrongVersion = mismatched('pick', nodeTarget(work, 'uses-node-mismatched'));
  assert.notEqual(wrongVersion.status, 0);
  assert.match(wrongVersion.stderr, /typings version/i);
  assert.doesNotMatch(wrongVersion.stdout, /"handoff"/);

  const missing = installVariant(work, toolTarball, 'typings-missing', root => {
    rmSync(join(root, 'node_modules', '@types'), { recursive: true, force: true });
    const manifestPath = join(root, 'package.json');
    const { dependencies, bundleDependencies, ...rest } = json(manifestPath);
    const { '@types/node': removed, ...others } = dependencies;
    writeFileSync(manifestPath, JSON.stringify({ ...rest, dependencies: others, bundleDependencies: bundleDependencies.filter(name => name !== '@types/node') }));
  });
  const absent = missing('pick', nodeTarget(work, 'uses-node-missing'));
  assert.notEqual(absent.status, 0);
  assert.match(absent.stderr, /typings is missing/i);
  assert.doesNotMatch(absent.stdout, /"handoff"/);
});

test('T10 verifies REQ9: a project that declares its own types keeps them', context => {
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
