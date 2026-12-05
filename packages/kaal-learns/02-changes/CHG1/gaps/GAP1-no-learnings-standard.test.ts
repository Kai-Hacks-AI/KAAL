/*---
id: TG1
guid: a01dcb1c-7e6c-4b39-b865-e1b04221ce13
verifies: [e85d9353-fbcb-4d98-98fa-e9b76674400f]
---*/
// Change Case of CHG1: it tests the delta and dies with the Change.
// RED while the gap is open: a target Case of the gap is RED (the check does not exist yet).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { join } from 'node:path';

const cases = ['L1', 'L2', 'L3', 'L4'].map((c) => join(import.meta.dirname, '..', '..', '..', '11-requirements', `${c}.test.ts`));

test('GAP1 is closed: the target Cases of its targets are GREEN', () => {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, ['--test', ...cases], { encoding: 'utf8', env });
  assert.equal(r.status, 0, 'L1 to L4 are GREEN');
});
