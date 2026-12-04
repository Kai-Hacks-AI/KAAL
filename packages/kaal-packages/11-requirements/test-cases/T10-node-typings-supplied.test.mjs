/*---
id: T10
guid: 0397459f-ff47-43cc-8689-52307946f1d0
verifies: [ba9e067b-7fd6-49c3-8719-6b66f3ec2508]
---*/
import assert from 'node:assert/strict';
import { rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { json, nodeTarget, run, setup } from './fixtures/pick-pack.mjs';

const typings = { name: '@types/node', version: '24.19.4' };

test('T10 verifies REQ9: Pick supplies Node typings to a declared build', context => {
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
