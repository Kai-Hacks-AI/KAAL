/*---
id: T-G8
guid: 43eb72b0-44a3-4b4d-a376-c8cb3050c8cb
verifies: [51ddd026-3a2a-4a50-b480-6d5c3370de9a]
---*/
// Pass criterion: Two runs of one fixture print identical reports, and a load failure yields no test.
// Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { observe, fail, loadFailure } from './support.ts';

test('deterministic and nothing invented', () => {
  assert.deepEqual(observe(fail), observe(fail));
  assert.deepEqual(observe(loadFailure)?.tests, []);
});
