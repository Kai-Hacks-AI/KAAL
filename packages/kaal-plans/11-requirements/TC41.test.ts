/*---
id: TC41
guid: 465fafb4-75cb-4609-b936-213a8528468e
verifies: [b089e1d1-d2a3-4220-8d72-aa0a158abc72]
---*/
// The command prints one SHARES result as its last line, with the readiness report as detail and the outcome and exit code that follow the verdict (REQ18).
// RED at PLAN: the command prints its own report, not a result (CHG11).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';
import { own } from './conformance.ts';

const script = join(own, '13-source', 'skills', 'kaal-plans', 'scripts', 'kaal-plans.ts');
const fixtures = join(import.meta.dirname, 'fixtures');
const cases: [string, string, number][] = [['ready', 'PASS', 0], ['red', 'FAIL', 1], ['malformed', 'FAIL', 1], ['unknown', 'UNKNOWN', 2]];

for (const [name, outcome, exit] of cases) {
  test(`TC41: ${name} is ${outcome} and exits ${exit}`, () => {
    const dir = join(fixtures, name);
    const run = spawnSync(process.execPath, [script, 'ready', join(dir, '02-changes', 'C1'), '--results', join(dir, 'results.json')], { encoding: 'utf8' });
    const lines = run.stdout.trim().split('\n');
    const result = JSON.parse(lines.at(-1)!);
    assert.equal(result.schema, 'kaal-shares/result@1');
    assert.equal(result.tool, 'kaal-plans');
    assert.equal(result.kind, 'deterministic');
    assert.equal(result.execution, 'COMPLETED');
    assert.equal(result.outcome, outcome);
    assert.equal(run.status, exit);
    assert.ok(result.detail?.report?.verdict, 'the readiness report rides in detail.report');
  });
}
