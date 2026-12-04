/*---
id: T-REQ1
guid: e9583a31-503c-4dfe-b4f9-a5f29133c5f1
verifies: [d7ecb1c5-c505-4568-a501-b603eeab8ba0]
---*/
// Pass criterion: Every outcome yields a report: tests for pass, fail, skip, todo; a problem and complete:false for load failure, empty file and early exit.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { observe, pass, fail, skipped, todo, empty, loadFailure, earlyExit } from './support.ts';

test('every outcome is observed', () => {
  for (const source of [pass, fail, skipped, todo]) {
    const r = observe(source);
    assert.ok(r, 'a report is printed');
    assert.equal(r.tests.length, 1);
  }
  for (const source of [empty, loadFailure, earlyExit]) {
    const r = observe(source);
    assert.ok(r, 'a report is printed');
    assert.equal(r.execution.complete, false);
    assert.ok(r.execution.problems.length >= 1);
  }
});
