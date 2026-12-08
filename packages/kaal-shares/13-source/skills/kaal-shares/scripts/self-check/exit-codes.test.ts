/*---
id: SC1
guid: 7c1a3e55-5f0b-4a53-9e0e-0f6e0b8d4a01
verifies: [1d15b229-3917-447c-b202-b522618b2dcf]
---*/
// Self-check Case: the exit codes. Shipped with the Skill and run by `kaal-shares verify self`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createResult, exitCodeOf, outcomeOfExit } from '../../libs/index.ts';

test('exit codes follow the outcome', () => {
  const det = (outcome: string) => createResult({ tool: 't', kind: 'deterministic', execution: 'COMPLETED', outcome });
  assert.deepEqual(['PASS', 'FAIL', 'UNKNOWN'].map((o) => exitCodeOf(det(o))), [0, 1, 2]);
  assert.equal(exitCodeOf(createResult({ tool: 't', kind: 'deterministic', execution: 'ERROR' })), 3);
  assert.equal(exitCodeOf(createResult({ tool: 't', kind: 'judgement', execution: 'COMPLETED', conclusion: 'done' })), 0);
  assert.deepEqual([0, 1, 2, 3].map((c) => outcomeOfExit(c, 'deterministic')), ['PASS', 'FAIL', 'UNKNOWN', 'ERROR']);
});
