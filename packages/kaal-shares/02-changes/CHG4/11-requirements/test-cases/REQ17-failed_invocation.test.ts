/*---
id: TC318
guid: 3d40a0cf-847f-45b4-ac54-62f7bb64f620
verifies: [ca49855a-bf32-4c50-ab2c-ca9f827386b0]
---*/
// Target Case, RED until the DO delivers interpretRun. It uses the built library only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { builtRoot, library } from './support.ts';

test('REQ17: a failed invocation is told from a reported result', async () => {
  const root = builtRoot();
  assert.ok(root, 'the built package exists');
  const s = await library(root);
  assert.equal(typeof s?.interpretRun, 'function', 'the library exposes interpretRun');
  const line = (outcome: string) => s.serialize(s.createResult({ tool: 't', kind: 'deterministic', execution: 'COMPLETED', outcome }));
  const run = (exit: number | null, stdout: string) => s.interpretRun({ exit, stdout, kind: 'deterministic' });
  // reported results
  assert.deepEqual([run(0, line('PASS') + '\n'), run(1, line('FAIL') + '\n'), run(2, line('UNKNOWN') + '\n')].map((r) => [r.invocation, r.outcome]), [['REPORTED', 'PASS'], ['REPORTED', 'FAIL'], ['REPORTED', 'UNKNOWN']]);
  const err = s.serialize(s.createResult({ tool: 't', kind: 'deterministic', execution: 'ERROR' }));
  assert.deepEqual([run(3, err + '\n').invocation, run(3, err + '\n').outcome], ['REPORTED', 'ERROR'], 'a reported execution error is reported');
  // failed invocations are ERROR, never FAIL or PASS
  for (const r of [run(127, ''), run(1, ''), run(0, 'not json\n'), run(0, '{"hello":1}\n'), run(1, line('PASS') + '\n'), run(139, line('PASS') + '\n'), run(null, line('PASS') + '\n'), run(4, line('PASS') + '\n')]) {
    assert.equal(r.invocation, 'FAILED');
    assert.equal(r.outcome, 'ERROR');
    assert.ok(Array.isArray(r.problems) && r.problems.length > 0, 'it says why');
  }
});
