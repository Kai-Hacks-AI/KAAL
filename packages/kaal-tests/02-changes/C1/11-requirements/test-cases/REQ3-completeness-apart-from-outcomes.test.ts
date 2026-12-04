/*---
id: T-REQ3
guid: 02ad3955-99c6-421e-91ab-ac64faad1c13
verifies: [0a6ceb62-21c2-4115-9b1a-c8c63397ec9d]
---*/
// Pass criterion: Incomplete runs report complete:false, no RED and no invented test; an assertion failure followed by a crash reports that RED and complete:false.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { observe, empty, loadFailure, earlyExit, failThenCrash } from './support.ts';

test('completeness is reported apart from outcomes', () => {
  for (const s of [empty, loadFailure, earlyExit]) {
    const r = observe(s);
    assert.equal(r.execution.complete, false);
    assert.equal(r.counts.RED, 0);
  }
  const mixed = observe(failThenCrash);
  assert.equal(mixed.counts.RED, 1);
  assert.equal(mixed.execution.complete, false);
});
