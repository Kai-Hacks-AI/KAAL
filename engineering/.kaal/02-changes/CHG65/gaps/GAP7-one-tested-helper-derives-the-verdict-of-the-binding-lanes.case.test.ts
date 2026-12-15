/*---
id: TC727
guid: 09892f7f-5174-4da9-a59f-489f1fa359b5
verifies: [15f42244-f004-49a0-af42-4c997ab869b6]
---*/
// Change Test Case of CHG65: it dies with the Change (the same tests stand on in TC728). The real helper runs with fake lane results; nothing is faked about its behaviour.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname.replace(/\/$/, '');
const helper = join(repo, 'engineering/13-source/github/scripts/derive-verdict.sh');
const ask = (...args: string[]) => { const r = spawnSync('bash', [helper, ...args], { encoding: 'utf8' }); return { code: r.status, out: r.stdout.trim() }; };

test('the binding lane succeeds: PASS, whatever an advisory lane does', () => {
  assert.deepEqual(ask('--binding', 'proto', 'proto=success', 'latest=failure'), { code: 0, out: 'outcome=PASS' });
  assert.deepEqual(ask('--binding', 'proto,latest', 'proto=success', 'latest=success', 'next=failure'), { code: 0, out: 'outcome=PASS' });
});

test('a binding lane fails or is cancelled: FAIL', () => {
  assert.deepEqual(ask('--binding', 'proto', 'proto=failure', 'latest=success'), { code: 1, out: 'outcome=FAIL' });
  assert.deepEqual(ask('--binding', 'proto', 'proto=cancelled'), { code: 1, out: 'outcome=FAIL' });
  assert.deepEqual(ask('--binding', 'proto,latest', 'proto=success', 'latest=failure'), { code: 1, out: 'outcome=FAIL' });
});

test('a binding lane with no evidence is UNKNOWN, never PASS and never FAIL: skipped, missing, or an unknown result', () => {
  assert.deepEqual(ask('--binding', 'proto', 'proto=skipped', 'latest=success'), { code: 2, out: 'outcome=UNKNOWN' });
  assert.deepEqual(ask('--binding', 'proto,latest', 'proto=success'), { code: 2, out: 'outcome=UNKNOWN' });
  assert.deepEqual(ask('--binding', 'proto', 'proto='), { code: 2, out: 'outcome=UNKNOWN' });
  assert.deepEqual(ask('--binding', 'proto', 'proto=surprise'), { code: 2, out: 'outcome=UNKNOWN' });
});

test('a failing binding lane is FAIL even when another binding lane has no evidence', () => {
  assert.deepEqual(ask('--binding', 'proto,latest', 'proto=failure', 'latest=skipped'), { code: 1, out: 'outcome=FAIL' });
});

test('an empty binding is UNKNOWN: nothing decides', () => {
  assert.deepEqual(ask('--binding', '', 'proto=success', 'latest=success'), { code: 2, out: 'outcome=UNKNOWN' });
});

test('a malformed call is ERROR, not a verdict', () => {
  assert.equal(ask('proto=success').code, 3);
  assert.equal(ask('--binding', 'proto', 'proto').code, 3);
  assert.equal(ask('--binding').code, 3);
});
