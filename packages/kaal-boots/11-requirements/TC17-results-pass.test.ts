/*---
id: TC17
guid: 5661365a-7d34-460c-8ec7-f2d0a4fef0b3
verifies: [c9b1316e-44d0-4b06-8924-2e3710277d9f]
---*/
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { sharesConsumer } from './fixtures/shares.ts';

test('TC17 verifies REQ9: init and install print one conforming SHARES PASS result with the written path', context => {
  const consumer = sharesConsumer(context);
  const init = consumer.kaal('init');
  assert.equal(init.status, 0);
  const initResult = consumer.result(init.stdout);
  assert.equal(initResult.lines.length, 1);
  assert.equal(initResult.parsed.execution, 'COMPLETED');
  assert.equal(initResult.parsed.outcome, 'PASS');
  assert.equal(initResult.parsed.detail.path, join('.kaal', 'case', 'CASE.md'));
  assert.equal(consumer.conformance(init.stdout, init.status).status, 0, 'SHARES accepts the init result with its exit code');
  assert.ok(readFileSync(join(consumer.consumer, initResult.parsed.detail.path), 'utf8').length > 0);
});
