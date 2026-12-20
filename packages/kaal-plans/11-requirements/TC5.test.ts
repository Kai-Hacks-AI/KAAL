/*---
id: TC5
guid: 6d3a9b07-1c4e-4f82-b5a1-0e7c92d8f316
verifies: [136f489f-95ad-48ba-a4c4-74ba7f97950f]
---*/
// RED counts only from a whole report (execution succeeded, complete true), otherwise it is UNKNOWN; and the Cases of every TESTS format
// (.test.ts, .test.mjs, .test.js) are found, by the script and by the conformance fixture.
// RED at PLAN: the readiness script reads neither yet (C1).
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { own, p1, p3, p9, reported } from './conformance.ts';

const script = join(own, '13-source', 'skills', 'kaal-plans', 'scripts', 'kaal-plans.ts');
const fixtures = join(import.meta.dirname, 'fixtures');

for (const name of ['redfailed', 'redincomplete', 'formats']) {
  test(`TC5: ${name} is judged as observed`, () => {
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

test('TC5: the conformance fixture finds .test.mjs and .test.js Cases', () => {
  const dir = join(fixtures, 'formats');
  assert.deepEqual([...p1(dir), ...p3(dir), ...p9(dir)], []);
});
