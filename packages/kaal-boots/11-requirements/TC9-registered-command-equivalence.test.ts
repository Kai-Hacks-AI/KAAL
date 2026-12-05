/*---
id: TC9
guid: 9a347d4c-38dc-4c25-bf5f-d240b2308208
verifies: [3ae73162-7d2a-42f3-af01-44ca7e837b85]
---*/
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';
import { registryConsumer } from './fixtures/registry.ts';

test('TC9 verifies REQ7: kaal <name> preserves the capability\'s authoritative help and passes its other commands through', context => {
  const consumer = registryConsumer(context, { commands: true });
  const standalone = (...args: string[]) => spawnSync(process.execPath, [join(consumer.consumer, 'node_modules', '@boots-fixture', 'kaal-fixture', 'bin', 'kaal-fixture.mjs'), ...args], { cwd: consumer.consumer, encoding: 'utf8' });

  // Registration is optional: the capability works on its own before and without it.
  assert.equal(standalone('help').status, 0);

  consumer.kaal('init', '@boots-fixture/kaal-fixture');
  assert.deepEqual(consumer.list().entries.find((entry: { package: string }) => entry.package === '@boots-fixture/kaal-fixture').commands, ['fixture']);

  // Registered help preserves the authoritative standalone help (it may add context, so it must contain it in full)
  // and ends the same way. Every other command passes through unchanged.
  const help = standalone('help');
  const registeredHelp = consumer.attempt('fixture', 'help');
  assert.ok(registeredHelp.stdout.includes(help.stdout), 'registered help contains the authoritative help');
  assert.equal(registeredHelp.status, help.status);
  for (const args of [['hello', 'world'], ['nope']]) {
    const own = standalone(...args);
    const registered = consumer.attempt('fixture', ...args);
    assert.equal(registered.stdout, own.stdout, args.join(' '));
    assert.equal(registered.stderr, own.stderr, args.join(' '));
    assert.equal(registered.status, own.status, args.join(' '));
  }

  // An unregistered name fails clearly and does nothing.
  const unknown = consumer.attempt('missing', 'help');
  assert.notEqual(unknown.status, 0);
  assert.match(unknown.stderr, /missing/);
});
