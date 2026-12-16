/*---
id: TC4
guid: 2f6d1c4e-7a93-4b58-8e0d-a15c3b9e7d24
verifies: [136f489f-95ad-48ba-a4c4-74ba7f97950f]
---*/
// GREEN counts only with the Observer's execution `succeeded` for that Case and the report `complete: true`. A failed, missing or incomplete fact makes the outcome UNKNOWN and the plan not ready.
// RED at PLAN: the readiness script does not read these facts yet (C1).
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { own, reported } from './conformance.ts';

const script = join(own, '13-source', 'skills', 'kaal-plans', 'scripts', 'kaal-plans.ts');
const fixtures = join(import.meta.dirname, 'fixtures');

for (const name of ['failedexec', 'incomplete', 'noexecution', 'nocomplete']) {
  test(`TC4: ${name} is not a whole report`, () => {
    assert.ok(existsSync(script), 'the script exists');
    const dir = join(fixtures, name);
    const run = spawnSync(process.execPath, [script, 'ready', join(dir, '02-changes', 'C1'), '--results', join(dir, 'results.json')], { encoding: 'utf8' });
    const expected = JSON.parse(readFileSync(join(dir, 'expected.json'), 'utf8'));
    assert.equal(run.status, expected.exit, 'the exit code carries the verdict');
    const report = reported(run.stdout);
    assert.equal(report.verdict, expected.verdict);
    assert.deepEqual(report.blocks.map((b: { id: string; role: string; outcome: string }) => ({ id: b.id, role: b.role, outcome: b.outcome })), expected.blocks);
  });
}
