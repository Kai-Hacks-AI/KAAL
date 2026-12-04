/*---
id: TC39
guid: ca684824-1d05-4c49-be95-74679b2e57f1
verifies: [89e84aca-5f7a-47ef-86be-7f71fcf124fb]
---*/
// Pass criterion: the observation echoes the run record, is versioned and has no verdict.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { evalObserve, run } from './eval-support.ts';

test('the eval observation is versioned, names the run and gives no verdict', () => {
  const out = evalObserve(run, { files: [] });
  assert.ok(out, 'an observation is printed');
  assert.equal(out.schema, 'kaal-tests/eval@1');
  assert.deepEqual([out.arm, out.agent, out.model, out.skill?.sha256], ['B-skill', 'fixture-agent', 'fixture-model', 'abc']);
  assert.deepEqual(out.runtime, run.runtime, 'the runtime is echoed as the run record gives it');
  assert.equal(['met', 'verdict', 'pass'].some((k) => k in out), false);
});
