/*---
id: TC2
guid: bb90399e-38b8-42ce-b55c-4c36a497a0c9
verifies: [d60bdbdb-7415-4b81-a9a8-1d5e2e19c63a]
---*/
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { concepts, initConsumer } from './fixtures/init.ts';

test('TC2 verifies REQ2: kaal init delivers the four CASE definitions and registers them once', context => {
  const consumer = initConsumer(context);
  consumer.init();
  const { definitions } = consumer.discover();
  assert.deepEqual(Object.keys(definitions), concepts);
  for (const text of Object.values(definitions)) assert.ok(text.trim().length > 0);
  const registered = readFileSync(consumer.instructions, 'utf8');
  assert.ok(registered.startsWith(consumer.original));
  const files = consumer.files();
  consumer.init();
  assert.equal(readFileSync(consumer.instructions, 'utf8'), registered);
  assert.deepEqual(consumer.files(), files);
});
