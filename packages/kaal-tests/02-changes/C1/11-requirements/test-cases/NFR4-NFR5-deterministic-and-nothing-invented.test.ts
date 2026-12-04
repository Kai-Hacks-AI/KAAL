/*---
id: T-NFR4-NFR5
guid: 43eb72b0-44a3-4b4d-a376-c8cb3050c8cb
verifies: [4f86a748-2072-432b-be7c-92c90d743186, 5f769fd5-48aa-4224-b110-4bca8fa9faf9]
---*/
// Pass criterion: Two runs of one fixture print identical reports, and a load failure yields no test.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { observe, fail, loadFailure } from './support.ts';

test('deterministic and nothing invented', () => {
  assert.deepEqual(observe(fail), observe(fail));
  assert.deepEqual(observe(loadFailure)?.tests, []);
});
