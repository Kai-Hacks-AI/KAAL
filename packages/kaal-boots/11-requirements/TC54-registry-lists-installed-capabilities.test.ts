/*---
id: TC54
guid: 2344bdd5-5c2a-49fd-87c7-604e687e8206
verifies: [9668c9e6-ebe6-480c-a292-bf329d180d82]
---*/
import assert from 'node:assert/strict';
import { readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { sharesConsumer } from './fixtures/shares.ts';

// The identity PACKAGES delivers, written into the installed package by the fixture as PACKAGES leaves it (identity.json: version and digest). BOOTS reports it as given and may not derive it.
const identity = { version: '1.2.3', digest: 'sha256:' + 'ab'.repeat(32) };

test('TC54 verifies REQ19: list --json is derived from .kaal, reports the delivered digest and drops a capability removed from .kaal', context => {
  const consumer = sharesConsumer(context, { skill: true });
  const listed = () => consumer.result(consumer.kaal('list', '--json').stdout).parsed.detail.capabilities;
  assert.deepEqual(listed(), [], 'a package that is only in node_modules is not registered');

  writeFileSync(join(consumer.consumer, 'node_modules', '@boots-fixture', 'workspace-greeting', 'identity.json'), JSON.stringify(identity));
  assert.equal(consumer.kaal('init', '@boots-fixture/workspace-greeting').status, 0);
  const [capability, ...others] = listed();
  assert.equal(others.length, 0);
  assert.equal(capability.name, '@boots-fixture/workspace-greeting');
  assert.equal(capability.version, identity.version);
  assert.equal(capability.digest, identity.digest, 'the digest is the one the package delivered, not derived');

  // The registry is derived: no separate list exists to edit. Removing the capability from .kaal removes it from the registry.
  const kaal = join(consumer.consumer, '.kaal');
  for (const name of readdirSync(kaal)) if (name !== 'case') rmSync(join(kaal, name), { recursive: true, force: true });
  assert.deepEqual(listed(), []);
});
