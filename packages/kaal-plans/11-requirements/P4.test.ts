/*---
id: P4
guid: 2cc761d0-caf3-4667-aead-b9b868f75d5b
verifies: [136f489f-95ad-48ba-a4c4-74ba7f97950f]
---*/
// The script gives a readiness verdict per Change (ready or not ready, UNKNOWN never ready), with the structure and each block's Case outcome as reasons, and the exit code carries it: 0 ready, 1 not ready.
// RED at PLAN: the script does not exist yet (G1).
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { own, reported } from './conformance.ts';

const script = join(own, '13-source', 'skills', 'kaal-plans', 'scripts', 'kaal-plans.ts');
const fixtures = join(import.meta.dirname, 'fixtures');

test('P4: the script exists', () => {
  assert.ok(existsSync(script), '13-source/skills/kaal-plans/scripts/kaal-plans.ts exists');
});

for (const name of ['ready', 'red', 'unknown', 'malformed']) {
  test(`P4: ${name} plan is reported line by line`, () => {
    assert.ok(existsSync(script), 'the script exists');
    const dir = join(fixtures, name);
    const run = spawnSync(process.execPath, [script, 'ready', join(dir, '02-changes', 'C1'), '--results', join(dir, 'results.json')], { encoding: 'utf8' });
    const expected = JSON.parse(readFileSync(join(dir, 'expected.json'), 'utf8'));
    assert.equal(run.status, expected.exit, 'the exit code carries the verdict: 0 ready, 1 FAIL, 2 UNKNOWN, 3 tool failure');
    const report = reported(run.stdout);
    assert.equal(report.verdict, expected.verdict);
    assert.equal(report.structure, expected.structure);
    assert.deepEqual(report.blocks.map((b: { id: string; role: string; outcome: string }) => ({ id: b.id, role: b.role, outcome: b.outcome })), expected.blocks);
    assert.ok(!('status' in report), 'the report writes no status into the plan');
  });
}
