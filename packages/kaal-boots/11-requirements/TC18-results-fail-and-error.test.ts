/*---
id: TC18
guid: 17bf4024-b411-45b9-bcc5-5e8ff9305715
verifies: [c9b1316e-44d0-4b06-8924-2e3710277d9f]
---*/
import assert from 'node:assert/strict';
import { appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { sharesConsumer } from './fixtures/shares.ts';

test('TC18 verifies REQ9: a refusal on a finding is FAIL exit 1 and misuse is ERROR exit 3, each one conforming line', context => {
  const consumer = sharesConsumer(context);
  assert.equal(consumer.kaal('init').status, 0);

  // A finding: a different CASE standard already sits where init would write it.
  appendFileSync(join(consumer.consumer, '.kaal', 'case', 'CASE.md'), '\nlocal change\n');
  const refused = consumer.kaal('init');
  assert.equal(refused.status, 1);
  assert.equal(consumer.result(refused.stdout).parsed.outcome, 'FAIL');
  assert.equal(consumer.conformance(refused.stdout, refused.status).status, 0);

  // A finding: the named package does not ship the Skill.
  const missing = consumer.kaal('install', '@kaihacksai/kaal-boots', 'absent-skill', '--skills-dir', 'skills', '--instructions', 'AGENTS.md');
  assert.equal(missing.status, 1);
  assert.equal(consumer.result(missing.stdout).parsed.outcome, 'FAIL');
  assert.equal(consumer.conformance(missing.stdout, missing.status).status, 0);

  // Misuse and an unknown command are execution problems, never findings.
  for (const args of [['install'], ['bogus'], ['init', 'surplus', 'arguments', 'here']]) {
    const misuse = consumer.kaal(...args);
    assert.equal(misuse.status, 3, `kaal ${args.join(' ')} exits 3`);
    const { lines, parsed } = consumer.result(misuse.stdout);
    assert.equal(lines.length, 1);
    assert.equal(parsed.execution, 'ERROR');
    assert.equal(parsed.outcome, undefined);
    assert.ok(parsed.diagnostics.length > 0);
    assert.equal(consumer.conformance(misuse.stdout, misuse.status).status, 0);
  }
});
