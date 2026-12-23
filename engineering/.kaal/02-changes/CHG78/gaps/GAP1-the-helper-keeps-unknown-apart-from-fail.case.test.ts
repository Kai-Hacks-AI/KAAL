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
const helper = process.env.KAAL_HELPER_UNDER_TEST ?? join(repo, 'engineering/13-source/github/scripts/derive-verdict.sh');
const ask = (...args: string[]) => { const r = spawnSync('bash', [helper, ...args], { encoding: 'utf8' }); return { code: r.status, out: r.stdout.trim() }; };
const PASS = { code: 0, out: 'outcome=PASS' }, FAIL = { code: 1, out: 'outcome=FAIL' }, UNKNOWN = { code: 2, out: 'outcome=UNKNOWN' };

// [result/outcome, expected verdict] for one binding lane. A slash makes the pair outcome-aware; the outcome must then be exactly PASS, FAIL, UNKNOWN or ERROR.
const table: Array<[string, typeof PASS]> = [
  ['success/PASS', PASS], ['success/FAIL', FAIL], ['success/UNKNOWN', UNKNOWN], ['success/ERROR', UNKNOWN], ['success/', UNKNOWN], ['success/maybe', UNKNOWN], ['success/pass', UNKNOWN],
  ['failure/FAIL', FAIL], ['failure/UNKNOWN', UNKNOWN], ['failure/ERROR', UNKNOWN], ['failure/PASS', UNKNOWN], ['failure/', UNKNOWN], ['failure/maybe', UNKNOWN],
  ['cancelled/FAIL', FAIL], ['cancelled/PASS', UNKNOWN], ['cancelled/UNKNOWN', UNKNOWN], ['cancelled/ERROR', UNKNOWN], ['cancelled/', UNKNOWN], ['cancelled/maybe', UNKNOWN],
  ['skipped/PASS', UNKNOWN], ['skipped/FAIL', UNKNOWN], ['skipped/', UNKNOWN], ['surprise/PASS', UNKNOWN],
];
test('GAP1: an outcome-aware pair: absent, invalid, contradictory and cancelled evidence is UNKNOWN, an established FAIL is kept, PASS needs success and PASS', () => {
  for (const [pair, expected] of table) assert.deepEqual(ask('--binding', 'proto', `proto=${pair}`), expected, pair);
});

test('GAP1: a legacy pair (no slash) behaves exactly as before: success PASS, failure and cancelled FAIL, anything else UNKNOWN', () => {
  assert.deepEqual(ask('--binding', 'proto', 'proto=success'), PASS);
  assert.deepEqual(ask('--binding', 'proto', 'proto=failure'), FAIL);
  assert.deepEqual(ask('--binding', 'proto', 'proto=cancelled'), FAIL);
  assert.deepEqual(ask('--binding', 'proto', 'proto=skipped'), UNKNOWN);
  assert.deepEqual(ask('--binding', 'proto', 'proto='), UNKNOWN);
  assert.deepEqual(ask('--binding', 'proto', 'proto=surprise'), UNKNOWN);
});

test('GAP1: across lanes FAIL beats UNKNOWN beats PASS, only binding lanes decide, and the two forms mix', () => {
  assert.deepEqual(ask('--binding', 'proto,latest', 'proto=failure/FAIL', 'latest=failure/UNKNOWN'), FAIL);
  assert.deepEqual(ask('--binding', 'proto,latest', 'proto=success/PASS', 'latest=failure/UNKNOWN'), UNKNOWN);
  assert.deepEqual(ask('--binding', 'proto,latest', 'proto=success/PASS', 'latest=success/PASS'), PASS);
  assert.deepEqual(ask('--binding', 'proto', 'proto=success/PASS', 'latest=failure/FAIL'), PASS);
  assert.deepEqual(ask('--binding', 'proto', 'proto=success/PASS', 'latest=failure/UNKNOWN'), PASS);
  assert.deepEqual(ask('--binding', 'proto,latest', 'proto=success', 'latest=failure/UNKNOWN'), UNKNOWN);
  assert.deepEqual(ask('--binding', 'proto,latest', 'proto=success/PASS'), UNKNOWN, 'a binding lane with no pair is UNKNOWN');
  assert.deepEqual(ask('--binding', '', 'proto=success/PASS'), UNKNOWN, 'an empty binding is UNKNOWN');
});

test('GAP1: a lane given twice, or an empty lane name, is a malformed call (ERROR), and an established FAIL is never overwritten', () => {
  assert.equal(ask('--binding', 'proto', 'proto=failure/FAIL', 'proto=success/PASS').code, 3, 'conflicting duplicates, FAIL first');
  assert.equal(ask('--binding', 'proto', 'proto=success/PASS', 'proto=failure/FAIL').code, 3, 'conflicting duplicates, FAIL last');
  assert.equal(ask('--binding', 'proto', 'proto=success', 'proto=success').code, 3, 'even identical duplicates');
  assert.equal(ask('--binding', 'proto', '=success', 'proto=success').code, 3, 'an empty lane name');
  assert.equal(ask('--binding', 'proto', '=success/PASS').code, 3, 'an empty lane name alone');
  assert.deepEqual(ask('--binding', 'proto,latest', 'proto=success', 'latest=failure'), FAIL, 'valid legacy calls are unchanged');
});

test('GAP1: a malformed call is still ERROR, not a verdict', () => {
  assert.equal(ask('--binding', 'proto', 'proto').code, 3);
  assert.equal(ask('proto=success/PASS').code, 3);
  assert.equal(ask('--binding').code, 3);
});
