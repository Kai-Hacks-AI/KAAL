/*---
id: T-G1
guid: e9583a31-503c-4dfe-b4f9-a5f29133c5f1
verifies: [1adb06bc-285c-4eea-bdf3-962ba4164476]
---*/
// Pass criterion: Every outcome yields a report: tests for pass, fail, skip, todo; a problem and complete:false for load failure, empty file and early exit.
// Written first and RED: nothing implements it yet.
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
