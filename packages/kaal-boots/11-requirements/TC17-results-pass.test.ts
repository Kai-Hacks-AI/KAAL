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

test('TC17 verifies REQ9: a successful init and a successful install print one conforming SHARES PASS result with the written path', context => {
  const consumer = sharesConsumer(context, { skill: true });
  const init = consumer.kaal('init');
  assert.equal(init.status, 0);
  const initResult = consumer.result(init.stdout);
  assert.equal(initResult.lines.length, 1);
  assert.equal(initResult.parsed.execution, 'COMPLETED');
  assert.equal(initResult.parsed.outcome, 'PASS');
  assert.equal(initResult.parsed.detail.path, join('.kaal', 'case', 'CASE.md'));
  assert.equal(consumer.conformance(init.stdout, init.status).status, 0, 'SHARES accepts the init result with its exit code');
  assert.ok(readFileSync(join(consumer.consumer, initResult.parsed.detail.path), 'utf8').length > 0);

  // A successful install is the same: one PASS line with the deployed Skill path in `detail`, and a repeat stays PASS.
  const install = () => consumer.kaal('install', '@boots-fixture/workspace-greeting', 'workspace-greeting', '--skills-dir', '.agent skills', '--instructions', 'AGENTS.md');
  for (const attempt of [install(), install()]) {
    assert.equal(attempt.status, 0);
    const { lines, parsed } = consumer.result(attempt.stdout);
    assert.equal(lines.length, 1);
    assert.equal(parsed.execution, 'COMPLETED');
    assert.equal(parsed.outcome, 'PASS');
    assert.equal(parsed.detail.path, join('.agent skills', 'workspace-greeting', 'SKILL.md'));
    assert.equal(consumer.conformance(attempt.stdout, attempt.status).status, 0, 'SHARES accepts the install result with its exit code');
  }
  assert.ok(readFileSync(join(consumer.consumer, '.agent skills', 'workspace-greeting', 'SKILL.md'), 'utf8').length > 0);
});
