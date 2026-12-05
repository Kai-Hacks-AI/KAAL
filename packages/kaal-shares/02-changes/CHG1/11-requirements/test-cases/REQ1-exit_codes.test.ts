/*---
id: TC301
guid: d1bc0005-e98c-4c74-9c0c-e89f28c4cc50
verifies: [1d15b229-3917-447c-b202-b522618b2dcf]
---*/
// Target Case, RED until the DO delivers the SHARES library and `kaal-shares check`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { file, library, run, shipped } from './support.ts';

test('REQ1: exit codes', async () => {
  const s = await library();
  assert.ok(s, 'the library entry exists');
  const code = (outcome: string) => s.exitCodeOf(s.createResult({ tool: 't', kind: 'deterministic', execution: 'completed', outcome }));
  assert.deepEqual([code('PASS'), code('FAIL'), code('UNKNOWN')], [0, 1, 2]);
  assert.equal(s.exitCodeOf(s.createResult({ tool: 't', kind: 'deterministic', execution: 'failed' })), 3);
  assert.equal(s.exitCodeOf({ schema: 'kaal-shares/result@1', status: 'SURPRISE' }), 3);
  assert.deepEqual([0, 1, 2, 3, 4, -1, 255].map((c) => s.outcomeOfExit(c)), ['PASS', 'FAIL', 'UNKNOWN', 'FAILED', 'FAILED', 'FAILED', 'FAILED']);
});
