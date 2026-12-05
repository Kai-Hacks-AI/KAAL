/*---
id: TC6
guid: 1b581832-3252-4d8a-866d-d3f389527a49
verifies: [18e08743-a34b-4095-9795-5c810be05c5d]
---*/
import assert from 'node:assert/strict';
import { readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { npmRun, output, setup, target } from './fixtures/pick-pack.mjs';

test('TC6 verifies NFR1: PACKAGES runs as the sole installed KAAL package', context => {
  const { work, consumer, command, pick } = setup(context);
  assert.deepEqual(readdirSync(join(consumer, 'node_modules', '@kaihacksai')), ['kaal-packages']);
  const listing = output(npmRun(['ls', '--all', '--json'], consumer));
  assert.deepEqual(Object.keys(listing.dependencies), ['@kaihacksai/kaal-packages']);
  const dependencies = listing.dependencies['@kaihacksai/kaal-packages'].dependencies ?? {};
  assert.equal(Object.keys(dependencies).some(name => name.startsWith('@kaihacksai/')), false);
  const receipt = output(command('pick', target(work, 'declared')));
  context.after(() => rmSync(join(receipt.dist, '..'), { recursive: true, force: true }));
  assert.deepEqual(receipt.build.compiler, {
    name: 'typescript',
    version: listing.dependencies['@kaihacksai/kaal-packages'].dependencies.typescript.version,
  });
  assert.equal(pick('source').verdict, 'ready-to-pack');
});
