/*---
id: TC54
guid: 2344bdd5-5c2a-49fd-87c7-604e687e8206
verifies: [9668c9e6-ebe6-480c-a292-bf329d180d82]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sharesConsumer } from './fixtures/shares.ts';

test('TC54 verifies REQ19: list --json reports only what is installed in .kaal', context => {
  const consumer = sharesConsumer(context, { skill: true });
  const empty = consumer.kaal('list', '--json');
  assert.equal(empty.status, 0);
  assert.deepEqual(consumer.result(empty.stdout).parsed.detail.capabilities, [], 'a package that is only in node_modules is not registered');

  assert.equal(consumer.kaal('init', '@boots-fixture/workspace-greeting').status, 0);
  const listed = consumer.kaal('list', '--json');
  assert.equal(listed.status, 0);
  const [capability, ...others] = consumer.result(listed.stdout).parsed.detail.capabilities;
  assert.equal(others.length, 0);
  assert.equal(capability.name, '@boots-fixture/workspace-greeting');
  assert.equal(typeof capability.version, 'string');
});
