/*---
id: TC16
guid: 5fd8acb5-b20b-4798-990e-b5f71e63797c
verifies: [2c739f4c-d912-437b-a28d-6262c10b9bcc]
---*/
import assert from 'node:assert/strict';
import { appendFileSync, existsSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { digest, registryConsumer } from './fixtures/registry.ts';

test('TC16 verifies REQ5: repeating init reports installed Skill content that is missing or modified, and never repairs it', context => {
  const consumer = registryConsumer(context);
  consumer.kaal('init', '@boots-fixture/greeter');
  const [entry] = consumer.list().entries;
  const skill = join(consumer.consumer, entry.skills[0].path);
  const installed = join(consumer.consumer, '.kaal');

  // A modified installed file: the repeat refuses and names the package, leaves the edit alone and keeps the report.
  appendFileSync(join(skill, 'SKILL.md'), '\nlocal change\n');
  const edited = readFileSync(join(skill, 'SKILL.md'), 'utf8');
  let before = digest(installed);
  const modified = consumer.attempt('init', '@boots-fixture/greeter');
  assert.notEqual(modified.status, 0);
  assert.match(modified.stderr, /@boots-fixture\/greeter/);
  assert.match(modified.stderr, /modified|missing/);
  assert.equal(readFileSync(join(skill, 'SKILL.md'), 'utf8'), edited);
  assert.equal(digest(installed), before);
  assert.deepEqual(consumer.list().entries, [entry]);

  // A missing installed file: the same refusal, and nothing is restored.
  rmSync(join(skill, 'libs', 'greeting.mjs'));
  before = digest(installed);
  const missing = consumer.attempt('init', '@boots-fixture/greeter');
  assert.notEqual(missing.status, 0);
  assert.match(missing.stderr, /@boots-fixture\/greeter/);
  assert.equal(digest(installed), before);

  // The whole installed package directory is gone while the registry still lists it: refuse, report and do not reinstall.
  rmSync(join(installed, 'packages'), { recursive: true });
  before = digest(installed);
  const gone = consumer.attempt('init', '@boots-fixture/greeter');
  assert.notEqual(gone.status, 0);
  assert.match(gone.stderr, /@boots-fixture\/greeter/);
  assert.match(gone.stderr, /missing/);
  assert.equal(existsSync(join(installed, 'packages')), false);
  assert.equal(digest(installed), before);
});
