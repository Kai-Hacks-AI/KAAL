/*---
id: TC305
guid: bab697cc-1c92-4eee-b4c9-7ea857886f49
verifies: [66c0c9c8-fa6d-4504-b2b0-ed0cb38db55c]
---*/
// Target Case, RED until the DO delivers the SHARES library and `kaal-shares check`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { file, library, run, shipped } from './contract-support.ts';

test('REQ5: judgement carries no authority', async () => {
  const s = await library();
  assert.ok(s, 'the library entry exists');
  const done = s.createResult({ tool: 't', kind: 'judgement', execution: 'COMPLETED', conclusion: 'the intent is met' });
  assert.equal(done.conclusion, 'the intent is met');
  assert.equal('outcome' in done, false);
  assert.equal(s.exitCodeOf(done), 0);
  assert.equal(done.kind, 'judgement');
  assert.notEqual(done.outcome, 'PASS');
  const withOutcome = s.createResult({ tool: 't', kind: 'judgement', execution: 'COMPLETED', conclusion: 'x', outcome: 'FAIL' });
  assert.equal('outcome' in withOutcome, false);
  assert.equal(s.exitCodeOf(s.createResult({ tool: 't', kind: 'judgement', execution: 'ERROR' })), 3);
  // negative: a completed judgement without a conclusion is not a success
  for (const conclusion of [undefined, '']) {
    const empty = s.createResult({ tool: 't', kind: 'judgement', execution: 'COMPLETED', conclusion });
    assert.equal(empty.execution, 'ERROR');
    assert.ok(empty.diagnostics.length > 0);
    assert.equal(s.exitCodeOf(empty), 3);
  }
});
