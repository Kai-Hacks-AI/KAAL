/*---
id: T6
guid: 1b581832-3252-4d8a-866d-d3f389527a49
verifies: [18e08743-a34b-4095-9795-5c810be05c5d]
---*/
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { json, npmRun, output, setup } from './fixtures/pick-pack.mjs';

test('T6 verifies NFR1: PACKAGES runs as the sole installed KAAL package', context => {
  const { consumer, installed, pick } = setup(context);
  assert.deepEqual(readdirSync(join(consumer, 'node_modules', '@kaihacksai')), ['kaal-packages']);
  const listing = output(npmRun(['ls', '--all', '--json'], consumer));
  assert.deepEqual(Object.keys(listing.dependencies), ['@kaihacksai/kaal-packages']);
  const dependencies = listing.dependencies['@kaihacksai/kaal-packages'].dependencies ?? {};
  assert.equal(Object.keys(dependencies).some(name => name.startsWith('@kaihacksai/')), false);
  assert.equal(json(join(installed, 'node_modules', 'typescript', 'package.json')).version,
    json(join(installed, 'package.json')).dependencies.typescript);
  assert.equal(pick('source').verdict, 'ready-to-pack');
});
