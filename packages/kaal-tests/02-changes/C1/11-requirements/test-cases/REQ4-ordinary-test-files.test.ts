/*---
id: T-REQ4
guid: 70f761e5-5c7f-4dbf-997f-0d639a0899cb
verifies: [a3c2f448-fed4-4805-93d3-dd44ea25ee41]
---*/
// Pass criterion: A plain node:test file, .mjs and .ts, with no KAAL import is observed GREEN.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { observe, pass } from './support.ts';

test('ordinary test files work', () => {
  for (const name of ['subject.test.mjs', 'subject.test.ts']) {
    assert.equal(observe(pass, name)?.counts?.GREEN, 1);
  }
});
