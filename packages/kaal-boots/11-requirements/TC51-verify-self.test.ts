/*---
id: TC51
guid: 851c3012-9e0b-41ae-b51c-84838368ebc7
verifies: [923cf347-7bcc-4d66-8f4c-e1a102e5e577]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sharesConsumer } from './fixtures/shares.ts';

test('TC51 verifies REQ16: verify self answers through SHARES with one conforming result', context => {
  const consumer = sharesConsumer(context, { skill: true });
  const run = consumer.kaal('verify', 'self');
  const { lines, parsed } = consumer.result(run.stdout);
  assert.equal(lines.length, 1);
  assert.equal(parsed.execution, 'COMPLETED');
  assert.equal(consumer.conformance(run.stdout, run.status).status, 0, 'SHARES accepts the result with its exit code');
});
