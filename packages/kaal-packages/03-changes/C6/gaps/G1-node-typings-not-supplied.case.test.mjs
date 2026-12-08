/*---
id: TC19
guid: 3e70343d-8c8f-4408-b63c-9fd6d38805a3
verifies: [05f9d780-49e3-49f7-9372-4a7ed08e7492]
---*/
import assert from 'node:assert/strict';
import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { nodeTarget } from '../../../11-requirements/fixtures/pick-pack.mjs';
import { setup } from '../../../11-requirements/fixtures/source.mjs';

test('TC19 verifies C6-G1: Pick succeeds without a shim and records the typings', context => {
  const { work, command } = setup(context);
  const result = command('pick', nodeTarget(work, 'no-shim'));
  assert.equal(result.status, 0, result.stderr || result.stdout);
  const receipt = JSON.parse(result.stdout);
  context.after(() => rmSync(join(receipt.dist, '..'), { recursive: true, force: true }));
  assert.equal(receipt.build.typings.name, '@types/node');
  assert.match(receipt.build.typings.version, /^24\./);
});
