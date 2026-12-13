/*---
id: TC48
guid: 93bd0460-8412-4961-92dd-cbb58da4486d
verifies: [d3cb2324-0c04-408f-bede-e6f2edb3bcb1]
---*/
// Wrong usage of verify is ERROR (3): a result with execution ERROR and no outcome (REQ20).
// RED at PLAN for a missing file (no verify, so no PLAN_UNREADABLE); a missing or extra argument is a guard, an ERROR before and after (CHG13).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';
import { own } from './conformance.ts';

const script = join(own, '13-source', 'skills', 'kaal-plans', 'scripts', 'kaal-plans.ts');
const ok = join(import.meta.dirname, 'fixtures', 'verify', 'ok', 'plan.md');
const uses: [string, string[], string][] = [
  ['no file', ['verify'], 'USAGE'],
  ['a missing file', ['verify', join(import.meta.dirname, 'fixtures', 'verify', 'no-such.md')], 'PLAN_UNREADABLE'],
  ['two files', ['verify', ok, ok], 'USAGE'],
];

for (const [name, args, code] of uses) {
  test(`TC48: ${name} is ERROR`, () => {
    const run = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });
    const result = JSON.parse(run.stdout.trim().split('\n').at(-1)!);
    assert.equal(result.schema, 'kaal-shares/result@1');
    assert.equal(result.execution, 'ERROR');
    assert.ok(!('outcome' in result));
    assert.equal(result.diagnostics[0].code, code);
    assert.equal(run.status, 3);
  });
}
