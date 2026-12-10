/*---
id: TC30
guid: 64a607e1-0419-4f0b-bdea-ef1ee904abbb
verifies: [24e2ef02-abd4-4cf8-aac4-7a5841f80950]
---*/
// A gap whose change Case is GREEN is closed, not stale: it stays, with its Case, until the ACT retires it (REQ2). P2 accepts it.
// RED at PLAN: P2 still reports a GREEN change Case as a stale gap (CHG6 amendment 1).
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';

const here = import.meta.dirname;

test('TC30: P2 accepts a package whose gap is closed', () => {
  const { NODE_TEST_CONTEXT: _drop, ...env } = process.env;
  const run = spawnSync(process.execPath, ['--test', join(here, 'P2.test.ts')], { encoding: 'utf8', env: { ...env, KAAL_PLANS_TARGET: join(here, 'fixtures', 'closedgap') } });
  assert.equal(run.status, 0, run.stdout + run.stderr);
});
