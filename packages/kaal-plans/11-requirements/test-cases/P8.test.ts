/*---
id: P8
guid: c1739807-5bf7-4924-9716-e305f0d38dfa
verifies: [f332671d-ebdf-4070-b346-2dd0f12da23c]
---*/
// P1 to P3 skip, and do not pass, on a package with no gaps and no blocks
// RED at PLAN: P1 to P3 pass or fail but never skip, and they assert the own reference (G7).
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';

const here = import.meta.dirname;

for (const name of ['P1.test.ts', 'P2.test.ts', 'P3.test.ts']) {
  test(`P8: ${name} reports nothing to check as skipped, not passed`, () => {
    const { NODE_TEST_CONTEXT: _drop, ...env } = process.env;
    const run = spawnSync(process.execPath, ['--test', '--test-reporter=tap', join(here, name)], { encoding: 'utf8', env: { ...env, KAAL_PLANS_TARGET: join(here, 'fixtures', 'empty') } });
    assert.match(run.stdout, /# skipped [1-9]/, 'the empty package is skipped');
    assert.match(run.stdout, /# pass 0/, 'nothing is passed');
  });
}
