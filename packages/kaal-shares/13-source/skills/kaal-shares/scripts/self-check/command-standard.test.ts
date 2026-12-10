/*---
id: SC5
guid: 9fa02611-fc94-4134-b1d6-b00fe4bed0a4
verifies: [13256c1f-1ab3-4651-a524-20c90fcf521e]
---*/
// Self-check Case: the standard test of a command judges the runs it is given. Shipped with the Skill and run by `kaal-shares verify self`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createResult, judgeCommand, serialize } from '../../libs/index.ts';

test('judgeCommand passes conforming runs and never passes missing ones', () => {
  const line = (r: Parameters<typeof createResult>[0]) => serialize(createResult(r)) + '\n';
  const ok = {
    kind: 'deterministic' as const,
    help: { exit: 0, stdout: 'usage\n' },
    result: { exit: 0, stdout: line({ tool: 't', kind: 'deterministic', execution: 'COMPLETED', outcome: 'PASS' }) },
    misuse: { exit: 3, stdout: line({ tool: 't', kind: 'deterministic', execution: 'ERROR' }) },
  };
  assert.equal(judgeCommand(ok).outcome, 'PASS');
  assert.equal(judgeCommand({ ...ok, misuse: undefined }).outcome, 'UNKNOWN');
  assert.equal(judgeCommand({ ...ok, help: { exit: 1, stdout: 'usage\n' } }).outcome, 'FAIL');
  assert.equal(judgeCommand('nonsense').execution, 'ERROR');
});
