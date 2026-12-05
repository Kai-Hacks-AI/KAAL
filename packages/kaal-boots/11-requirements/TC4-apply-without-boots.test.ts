/*---
id: TC4
guid: 0aa522de-13a3-4ffc-92bb-eae7c7a26c5a
verifies: [da784817-9714-4fdb-a61e-ac2c9c4acf09]
---*/
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { install, pack } from './fixtures/boots-build.ts';
import { initConsumer } from './fixtures/init.ts';

const capability = fileURLToPath(new URL('./fixtures/capability-package/', import.meta.url));

test('TC4 verifies REQ4: the standard applies without BOOTS, and a conforming capability lists no BOOTS dependency', context => {
  const consumer = initConsumer(context);
  consumer.init();
  const { entry } = consumer.discover();
  assert.match(readFileSync(entry, 'utf8'), /without depending on BOOTS/);

  const manifest = JSON.parse(readFileSync(join(capability, 'package.json'), 'utf8'));
  for (const field of ['dependencies', 'peerDependencies', 'optionalDependencies', 'devDependencies']) {
    assert.equal(Object.keys(manifest[field] ?? {}).some((name: string) => name.includes('kaal-boots')), false, `${field} names BOOTS`);
  }
  assert.equal(JSON.stringify(manifest.bundleDependencies ?? manifest.bundledDependencies ?? []).includes('kaal-boots'), false);

  // The capability installs and ships its Skill with BOOTS absent.
  const alone = join(consumer.work, 'without-boots');
  install(alone, consumer.work, [pack(capability, consumer.work)]);
  assert.equal(existsSync(join(alone, 'node_modules', '@boots-fixture', 'orders', 'skills', 'orders', 'SKILL.md')), true);
  assert.equal(existsSync(join(alone, 'node_modules', '@kaihacksai')), false);
});
