/*---
id: TC3
guid: f1b41c24-d31a-4225-a5d0-dbf5a9c9c86f
verifies: [933bd209-8214-4007-9cf5-9c04b762c35e]
---*/
// Pass criterion: A pipeline whose first stage fails and last stage succeeds is reported with a non-zero exit code, and the command exits non-zero.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, declare, exit, codes } from './support.ts';

test('an upstream failure is not masked', async () => {
  const { status, report } = run({
    'guards.json': declare('pipe', `${exit(1)} | ${exit(0)}`),
  });
  assert.ok(report, 'a report is printed');
  assert.notEqual(report.safeguards[0].exitCode, 0);
  assert.equal(status, (await codes()).FAIL);
});
