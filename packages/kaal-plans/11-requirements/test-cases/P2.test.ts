/*---
id: P2
guid: 710d50bf-f014-4a6d-957a-383437f7bc35
verifies: [24e2ef02-abd4-4cf8-aac4-7a5841f80950]
---*/
// the Case of every gap is RED on the current state, or the gap is labelled regression
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { has, p2, target } from './conformance.ts';

test('P2: the Case of every gap is RED on the current state, or the gap is labelled regression', { skip: has('gap') ? false : 'nothing to check: UNKNOWN' }, () => {
  assert.deepEqual(p2(), [], `${target} conforms`);
});
