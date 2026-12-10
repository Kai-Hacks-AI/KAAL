/*---
id: TC6
guid: 1b581832-3252-4d8a-866d-d3f389527a49
verifies: [18e08743-a34b-4095-9795-5c810be05c5d]
---*/
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { npmRun, output, setup, target } from '../fixtures/pick-pack.ts';

test('TC6 verifies NFR1: PACKAGES runs as the sole installed KAAL package', context => {
  const { work, consumer, command, pick } = setup(context);
  assert.deepEqual(readdirSync(join(consumer, 'node_modules', '@kaihacksai')), ['kaal-packages']);
  const listing = output(npmRun(['ls', '--all', '--json'], consumer));
  assert.deepEqual(Object.keys(listing.dependencies), ['@kaihacksai/kaal-packages']);
  // A KAAL library that PACKAGES uses is carried inside its Skill (REQ17), so it is part of the one installed package.
  const installed = join(consumer, 'node_modules', '@kaihacksai', 'kaal-packages');
  const carried = join(installed, 'skills', 'kaal-packages', 'node_modules');
  const receipt = output(command('pick', target(work, 'declared')));
  context.after(() => rmSync(join(receipt.dist, '..'), { recursive: true, force: true }));
  assert.deepEqual(receipt.build.compiler, {
    name: 'typescript',
    version: JSON.parse(readFileSync(join(carried, 'typescript', 'package.json'), 'utf8')).version,
  });
  assert.equal(pick('source').verdict, 'ready-to-pack');
});
