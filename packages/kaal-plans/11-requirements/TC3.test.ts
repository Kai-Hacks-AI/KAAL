/*---
id: TC3
guid: 8b1e2f6a-3d0c-4b7e-9a55-6c2f1d7e4a90
verifies: [136f489f-95ad-48ba-a4c4-74ba7f97950f]
---*/
// The readiness verdict is not ready when a gap has no change Case or a gap target has no Case, even with every block GREEN and no Case outcome consulted.
// RED at PLAN: the readiness script does not check this coverage yet (C1).
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { own, reported } from './conformance.ts';

const script = join(own, '13-source', 'skills', 'kaal-plans', 'scripts', 'kaal-plans.ts');
const fixtures = join(import.meta.dirname, 'fixtures');

test('TC3: a fully covered gap-only plan is ready although its target and gap Cases are RED', () => {
  assert.ok(existsSync(script), 'the script exists');
  const dir = join(fixtures, 'gaponly');
  const run = spawnSync(process.execPath, [script, 'ready', join(dir, '02-changes', 'C1'), '--results', join(dir, 'results.json')], { encoding: 'utf8' });
  const expected = JSON.parse(readFileSync(join(dir, 'expected.json'), 'utf8'));
  assert.equal(run.status, expected.exit, 'ready: exit 0');
  const report = reported(run.stdout);
  assert.equal(report.verdict, expected.verdict);
  assert.equal(report.structure, expected.structure);
});

for (const name of ['nocase', 'nocoverage']) {
  test(`TC3: ${name} plan is not ready`, () => {
    assert.ok(existsSync(script), 'the script exists');
    const dir = join(fixtures, name);
    const run = spawnSync(process.execPath, [script, 'ready', join(dir, '02-changes', 'C1'), '--results', join(dir, 'results.json')], { encoding: 'utf8' });
    const expected = JSON.parse(readFileSync(join(dir, 'expected.json'), 'utf8'));
    assert.equal(run.status, expected.exit, 'the exit code carries the verdict');
    const report = reported(run.stdout);
    assert.equal(report.verdict, expected.verdict);
    assert.equal(report.structure, expected.structure);
  });
}
