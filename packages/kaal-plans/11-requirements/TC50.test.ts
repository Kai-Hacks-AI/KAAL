/*---
id: TC50
guid: bc1b5f56-2dbd-4575-ac8e-e70353e1c621
verifies: [836a3edb-015c-4afe-96a3-eed1db48f69f]
---*/
// verify self runs the self-check Cases the Skill ships and is PASS with exit 0 when all ran and passed (REQ21).
// RED at PLAN: the command has no verify self (CHG14).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { own } from './conformance.ts';

const skill = join(own, '13-source', 'skills', 'kaal-plans');

test('TC50: the Skill ships a self-check Case beside the command', () => {
  assert.ok(existsSync(join(skill, 'cases', 'self.test.ts')), 'cases/self.test.ts is in the Skill source');
});

test('TC50: verify self is PASS, exits 0 and counts the Cases it ran', () => {
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
  const run = spawnSync(process.execPath, [join(skill, 'scripts', 'kaal-plans.ts'), 'verify', 'self'], { encoding: 'utf8', env });
  const result = JSON.parse(run.stdout.trim().split('\n').at(-1)!);
  assert.equal(result.schema, 'kaal-shares/result@1');
  assert.equal(result.outcome, 'PASS');
  assert.equal(run.status, 0);
  assert.ok(result.detail.passed > 0 && result.detail.failed === 0 && result.detail.passed === result.detail.expected, 'every expected Case ran and passed');
});

test('TC50: verify self with an argument is ERROR', () => {
  const run = spawnSync(process.execPath, [join(skill, 'scripts', 'kaal-plans.ts'), 'verify', 'self', 'extra'], { encoding: 'utf8' });
  const result = JSON.parse(run.stdout.trim().split('\n').at(-1)!);
  assert.equal(result.execution, 'ERROR');
  assert.equal(run.status, 3);
});
