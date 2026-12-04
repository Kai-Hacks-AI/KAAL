/*---
id: P4
guid: 2cc761d0-caf3-4667-aead-b9b868f75d5b
verifies: [136f489f-95ad-48ba-a4c4-74ba7f97950f]
---*/
// The script reports, per Change, structure and each block's Case outcome from a results file, with no verdict and exit 0.
// RED at PLAN: the script does not exist yet (G1).
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { own } from './conformance.ts';

const script = join(own, '13-source', 'scripts', 'kaal-plans.ts');
const fixtures = join(import.meta.dirname, 'fixtures');

test('P4: the script exists', () => {
  assert.ok(existsSync(script), '13-source/scripts/kaal-plans.ts exists');
});

for (const name of ['ready', 'red', 'unknown', 'malformed']) {
  test(`P4: ${name} plan is reported line by line`, () => {
    assert.ok(existsSync(script), 'the script exists');
    const dir = join(fixtures, name);
    const run = spawnSync(process.execPath, [script, 'ready', join(dir, '02-changes', 'C1'), '--results', join(dir, 'results.json'), '--json'], { encoding: 'utf8' });
    const expected = JSON.parse(readFileSync(join(dir, 'expected.json'), 'utf8'));
    assert.equal(run.status, expected.exit, 'exit 0 unless the tool itself fails: no go or no-go exit code');
    const report = JSON.parse(run.stdout);
    assert.equal(report.structure, expected.structure);
    assert.deepEqual(report.blocks.map((b: { id: string; role: string; outcome: string }) => ({ id: b.id, role: b.role, outcome: b.outcome })), expected.blocks);
    assert.ok(!('verdict' in report) && !('go' in report), 'the report holds no verdict');
  });
}
