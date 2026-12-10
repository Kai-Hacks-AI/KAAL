/*---
id: TC52
guid: f658da0d-251f-45ea-abfb-c8463859e1a1
verifies: [65da4b9f-cb08-4641-8b14-eac540c396d6]
---*/
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { sharesConsumer } from './fixtures/shares.ts';

const valid = fileURLToPath(new URL('./fixtures/skill-package/', import.meta.url));

test('TC52 verifies REQ17: verify case judges a declaration, changes nothing and knows no caller', context => {
  const consumer = sharesConsumer(context, { skill: true });
  const empty = mkdtempSync(join(tmpdir(), 'boots-case-'));
  const before = readdirSync(valid, { recursive: true }).sort();

  const pass = consumer.kaal('verify', 'case', valid);
  assert.equal(consumer.result(pass.stdout).parsed.outcome, 'PASS');
  assert.equal(pass.status, 0);
  assert.deepEqual(readdirSync(valid, { recursive: true }).sort(), before, 'the target is unchanged');

  const nothing = consumer.kaal('verify', 'case', empty);
  assert.equal(consumer.result(nothing.stdout).parsed.outcome, 'UNKNOWN');
  assert.equal(nothing.status, 2);
  assert.equal(consumer.conformance(nothing.stdout, nothing.status).status, 0);

  const missing = consumer.kaal('verify', 'case');
  assert.equal(missing.status, 3, 'a missing directory is a usage error');
  assert.equal(consumer.result(missing.stdout).parsed.execution, 'ERROR');
});
