/*---
id: TC5
guid: 5c0c1cf8-58fc-4a53-a259-291ee783e0ac
verifies: [2c739f4c-d912-437b-a28d-6262c10b9bcc]
---*/
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { run } from './fixtures/boots-build.ts';
import { digest, registryConsumer } from './fixtures/registry.ts';

test('TC5 verifies REQ5: kaal init <package> installs into .kaal and the registry reports what is installed', context => {
  const consumer = registryConsumer(context);
  assert.equal(existsSync(join(consumer.consumer, '.git')), false);
  assert.deepEqual(consumer.list().entries, []);

  consumer.kaal('init', '@boots-fixture/greeter');
  const [entry] = consumer.list().entries;
  assert.equal(entry.package, '@boots-fixture/greeter');
  assert.equal(entry.version, '2.1.0');
  // Package identity is preserved as delivered: SemVer plus a content digest. Skills carry no version of their own.
  // The supplier states its identity in identity.json at the package root; BOOTS must report exactly those values and never compute its own.
  assert.equal(entry.digest, 'sha256:' + '5ca1ab1e'.repeat(8));
  assert.equal(entry.skills[0].version, undefined);
  assert.deepEqual(entry.skills.map((skill: { name: string }) => skill.name), ['greeter']);
  assert.equal(entry.skills[0].installed, true);

  // Repeating init changes nothing: the report and every installed byte stay identical.
  const before = digest(join(consumer.consumer, '.kaal'));
  consumer.kaal('init', '@boots-fixture/greeter');
  consumer.kaal('init', '@boots-fixture/greeter');
  assert.deepEqual(consumer.list().entries, [entry]);
  assert.equal(digest(join(consumer.consumer, '.kaal')), before);

  // .kaal is the installed truth: the package may leave node_modules and the Skill still runs from .kaal.
  consumer.removeTransport();
  assert.deepEqual(consumer.list().entries, [entry]);
  for (const part of ['SKILL.md', 'scripts/greet.mjs', 'libs/greeting.mjs', 'assets/name.txt', 'references/notes.md']) assert.ok(existsSync(join(consumer.consumer, entry.skills[0].path, part)), part);
  assert.equal(run(process.execPath, [join(consumer.consumer, entry.skills[0].path, 'scripts', 'greet.mjs')], consumer.consumer), 'hello from the registered fixture');
});
