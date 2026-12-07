/*---
id: TC19
guid: 45389f9e-b917-47e9-9983-1a40b7e7cd87
verifies: [45fd6e4a-f92c-4752-95ef-5f0ad1b6e2ec]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sharesConsumer } from './fixtures/shares.ts';

test('TC19 verifies REQ10: every help invocation is answered through SHARES, exits 0 and names each command', context => {
  const consumer = sharesConsumer(context);
  const help = consumer.kaal('help');
  assert.equal(help.status, 0);
  for (const args of [['help'], ['--help'], ['-h'], []]) {
    const result = consumer.kaal(...args);
    assert.equal(result.status, 0, `kaal ${args.join(' ')} exits 0`);
    assert.equal(result.stdout, help.stdout, `kaal ${args.join(' ')} prints the same help`);
  }
  // The commands BOOTS provides, each with its usage.
  assert.match(help.stdout, /\bkaal init\b/);
  assert.match(help.stdout, /\bkaal install\b/);
  // The contract block comes from SHARES' help convention: exit codes with their meaning and the result schema.
  for (const word of ['PASS', 'FAIL', 'UNKNOWN', 'ERROR', 'kaal-shares/result@1']) assert.ok(help.stdout.includes(word), `help carries ${word}`);
  assert.match(help.stdout, /(^|\n)\s*3\s+ERROR/);
});
