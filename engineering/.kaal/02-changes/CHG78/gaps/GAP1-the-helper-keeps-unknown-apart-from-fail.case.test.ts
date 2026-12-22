/*---
id: TC787
guid: 555f9c7d-4dc4-40e7-bdbc-55802b5bf597
verifies: [6376f5be-57af-4031-bd61-0996212ffb6d]
---*/
// Change Test Case of CHG78: it dies with the Change. The real helper runs with fake lane pairs; nothing is faked about its behaviour.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname.replace(/\/$/, '');
const helper = join(repo, 'engineering/13-source/github/scripts/derive-verdict.sh');
const ask = (...args: string[]) => { const r = spawnSync('bash', [helper, ...args], { encoding: 'utf8' }); return { code: r.status, out: r.stdout.trim() }; };
const PASS = { code: 0, out: 'outcome=PASS' }, FAIL = { code: 1, out: 'outcome=FAIL' }, UNKNOWN = { code: 2, out: 'outcome=UNKNOWN' };

test('GAP1: a lane that failed because it finished UNKNOWN (or ERROR) is UNKNOWN, not FAIL', () => {
  assert.deepEqual(ask('--binding', 'latest', 'latest=failure/UNKNOWN'), UNKNOWN);
  assert.deepEqual(ask('--binding', 'latest', 'latest=failure/ERROR'), UNKNOWN);
});

test('GAP1: a demonstrated failure is still FAIL, with or without an outcome, and a cancelled lane is FAIL', () => {
  assert.deepEqual(ask('--binding', 'proto', 'proto=failure/FAIL'), FAIL);
  assert.deepEqual(ask('--binding', 'proto', 'proto=failure'), FAIL);
  assert.deepEqual(ask('--binding', 'proto', 'proto=failure/'), FAIL, 'an empty outcome is none');
  assert.deepEqual(ask('--binding', 'proto', 'proto=cancelled/UNKNOWN'), FAIL);
});

test('GAP1: success is PASS only with a PASS outcome or none; any other outcome is never PASS', () => {
  assert.deepEqual(ask('--binding', 'proto', 'proto=success/PASS'), PASS);
  assert.deepEqual(ask('--binding', 'proto', 'proto=success'), PASS);
  assert.deepEqual(ask('--binding', 'proto', 'proto=success/UNKNOWN'), UNKNOWN);
  assert.deepEqual(ask('--binding', 'proto', 'proto=success/maybe'), UNKNOWN);
  assert.deepEqual(ask('--binding', 'proto', 'proto=success/FAIL'), FAIL);
});

test('GAP1: a lane that did not run is UNKNOWN whatever it says, and across lanes FAIL beats UNKNOWN and advisory lanes never decide', () => {
  assert.deepEqual(ask('--binding', 'proto', 'proto=skipped/PASS'), UNKNOWN);
  assert.deepEqual(ask('--binding', 'proto,latest', 'proto=failure/FAIL', 'latest=failure/UNKNOWN'), FAIL);
  assert.deepEqual(ask('--binding', 'proto', 'proto=success/PASS', 'latest=failure/FAIL'), PASS);
  assert.deepEqual(ask('--binding', 'proto', 'proto=success/PASS', 'latest=failure/UNKNOWN'), PASS);
});

test('GAP1: a pair with no outcome behaves as before, and a malformed call is still ERROR', () => {
  assert.deepEqual(ask('--binding', 'proto', 'proto=failure', 'latest=success'), FAIL);
  assert.deepEqual(ask('--binding', 'proto', 'proto=skipped'), UNKNOWN);
  assert.equal(ask('--binding', 'proto', 'proto').code, 3);
});
