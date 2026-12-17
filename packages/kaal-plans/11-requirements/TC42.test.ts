/*---
id: TC42
guid: 36667777-8226-4dd5-b72b-6b7def70bbcb
verifies: [b089e1d1-d2a3-4220-8d72-aa0a158abc72]
---*/
// Wrong usage and unreadable inputs are ERROR (3): a result with execution ERROR and no outcome (REQ18).
// RED at PLAN: the command exits 2 and prints a usage line (CHG11).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';
import { own } from './conformance.ts';

const script = join(own, '13-source', 'skills', 'kaal-plans', 'scripts', 'kaal-plans.ts');
const ready = join(import.meta.dirname, 'fixtures', 'ready');
const uses: [string, string[]][] = [
  ['no arguments', []],
  ['an unknown command', ['bogus']],
  ['a missing results file', ['ready', join(ready, '02-changes', 'C1'), '--results', join(ready, 'no-such.json')]],
  ['a missing change folder', ['ready', join(ready, 'no-such'), '--results', join(ready, 'results.json')]],
];

for (const [name, args] of uses) {
  test(`TC42: ${name} is ERROR`, () => {
    const run = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });
    const result = JSON.parse(run.stdout.trim().split('\n').at(-1)!);
    assert.equal(result.schema, 'kaal-shares/result@1');
    assert.equal(result.execution, 'ERROR');
    assert.ok(!('outcome' in result), 'an execution error carries no evidence outcome');
    assert.equal(run.status, 3);
  });
}
