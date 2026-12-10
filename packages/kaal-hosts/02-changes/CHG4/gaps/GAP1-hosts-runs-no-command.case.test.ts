/*---
id: TC15
guid: 2347835c-d77e-453b-b539-1c6447075ff3
verifies: [af1217c7-b28a-4716-b41a-431adf24a65b]
---*/
// Change Case of CHG4: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hostsRun, node, script } from '../../../11-requirements/fixtures-run/run.ts';

test('TC15 verifies GAP1: HOSTS runs a command line', async () => {
  const r = await hostsRun(`${node} ${script('exit.mjs')} 0`);
  assert.equal(r.report?.started, true);
});
