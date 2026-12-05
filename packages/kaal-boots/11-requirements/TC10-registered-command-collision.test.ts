/*---
id: TC10
guid: 5fafb1eb-6cd7-4e65-86dd-b2aca8f482d9
verifies: [3ae73162-7d2a-42f3-af01-44ca7e837b85]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { registryConsumer } from './fixtures/registry.ts';

test('TC10 verifies REQ7: a command name claimed by two registered packages is refused, never chosen silently', context => {
  const consumer = registryConsumer(context, { commands: true, conflict: true });
  consumer.kaal('init', '@boots-fixture/kaal-fixture');
  consumer.kaal('init', '@boots-fixture/kaal-fixture-alt');

  const refused = consumer.attempt('fixture', 'hello');
  assert.notEqual(refused.status, 0);
  assert.equal(refused.stdout, '');
  assert.match(refused.stderr, /@boots-fixture\/kaal-fixture\b/);
  assert.match(refused.stderr, /@boots-fixture\/kaal-fixture-alt\b/);

  const claims = consumer.list().entries.filter((entry: { commands?: string[] }) => entry.commands?.includes('fixture')).map((entry: { package: string }) => entry.package).sort();
  assert.deepEqual(claims, ['@boots-fixture/kaal-fixture', '@boots-fixture/kaal-fixture-alt']);
});
