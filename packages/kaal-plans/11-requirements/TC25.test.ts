/*---
id: TC25
guid: 9cba4600-9ca2-4d9b-b023-4842151988ac
verifies: [5999ee2e-8abd-421e-8554-3b47f3878b62]
---*/
// A plan in a Change folder carries its own identity and holds no Change identity and no status.
// RED at PLAN: the readiness script does not check this yet (CHG5).
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { own, reported } from './conformance.ts';

const script = join(own, '13-source', 'skills', 'kaal-plans', 'scripts', 'kaal-plans.ts');
const fixtures = join(import.meta.dirname, 'fixtures');

for (const name of ['planident', 'planclash']) {
  test(`TC25: ${name}`, () => {
    assert.ok(existsSync(script), 'the script exists');
    const dir = join(fixtures, name);
    const run = spawnSync(process.execPath, [script, 'ready', join(dir, '02-changes', 'CHG1'), '--results', join(dir, 'results.json')], { encoding: 'utf8' });
    const expected = JSON.parse(readFileSync(join(dir, 'expected.json'), 'utf8'));
    assert.equal(run.status, expected.exit, 'the exit code carries the verdict');
    const report = reported(run.stdout);
    assert.equal(report.verdict, expected.verdict);
    assert.equal(report.structure, expected.structure);
  });
}
