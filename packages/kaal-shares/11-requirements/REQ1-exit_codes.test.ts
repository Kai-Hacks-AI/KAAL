/*---
id: TC301
guid: d1bc0005-e98c-4c74-9c0c-e89f28c4cc50
verifies: [1d15b229-3917-447c-b202-b522618b2dcf]
---*/
// Target Case, RED until the DO delivers the SHARES library and `kaal-shares check`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { file, library, run, shipped } from './support-contract.ts';

test('REQ1: exit codes', async () => {
  const s = await library();
  assert.ok(s, 'the library entry exists');
  const code = (outcome: string) => s.exitCodeOf(s.createResult({ tool: 't', kind: 'deterministic', execution: 'COMPLETED', outcome }));
  assert.deepEqual([code('PASS'), code('FAIL'), code('UNKNOWN')], [0, 1, 2]);
  assert.equal(s.exitCodeOf(s.createResult({ tool: 't', kind: 'deterministic', execution: 'ERROR' })), 3);
  assert.equal(s.exitCodeOf({ schema: 'kaal-shares/result@1', status: 'SURPRISE' }), 3);
  assert.deepEqual([0, 1, 2, 3, 4, -1, 255].map((c) => s.outcomeOfExit(c, 'deterministic')), ['PASS', 'FAIL', 'UNKNOWN', 'ERROR', 'ERROR', 'ERROR', 'ERROR']);
  assert.deepEqual([0, 1, 2, 3].map((c) => s.outcomeOfExit(c, 'judgement')), ['COMPLETED', 'ERROR', 'ERROR', 'ERROR']);
  // negative: the code alone never says PASS, and malformed results never succeed
  for (const c of [0, 1, 2]) assert.equal(s.outcomeOfExit(c), 'ERROR');
  assert.equal(s.outcomeOfExit(0, 'surprise'), 'ERROR');
  const base = { schema: 'kaal-shares/result@1', tool: 't', execution: 'COMPLETED', diagnostics: [] };
  assert.equal(s.exitCodeOf({ ...base, kind: 'judgement' }), 3, 'a completed judgement without a conclusion');
  assert.equal(s.exitCodeOf({ ...base, kind: 'deterministic', outcome: ['PASS'] }), 3, 'a non-string outcome is not coerced');
  const { diagnostics: _omitted, ...noDiagnostics } = base;
  assert.equal(s.exitCodeOf({ ...noDiagnostics, kind: 'deterministic', outcome: 'PASS' }), 3, 'diagnostics are required');
  assert.equal(s.exitCodeOf({ ...base, kind: 'deterministic', outcome: 'PASS', tool: '' }), 3, 'a result without a tool');
  assert.equal(s.exitCodeOf({ ...base, kind: 'deterministic', outcome: 'PASS', diagnostics: 'x' }), 3, 'malformed diagnostics');
  assert.equal(s.exitCodeOf({ ...base, kind: 'deterministic', execution: 'completed', outcome: 'PASS' }), 3, 'the retired lowercase vocabulary');
  assert.equal(s.exitCodeOf({ ...base, kind: 'deterministic', execution: 'ERROR', outcome: 'PASS' }), 3, 'an ERROR execution that carries an outcome');
});
