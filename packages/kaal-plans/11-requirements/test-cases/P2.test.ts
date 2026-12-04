/*---
id: P2
guid: 710d50bf-f014-4a6d-957a-383437f7bc35
verifies: [24e2ef02-abd4-4cf8-aac4-7a5841f80950, f11abba6-d6f5-4f30-8e50-87a312c81a9d]
---*/
// the Case of every gap is RED on the current state, or the gap is labelled regression
// RED at PLAN: the standard that this Case checks a package against does not exist yet (G1).
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { p2, standard, target } from './conformance.ts';

test('P2: the Case of every gap is RED on the current state, or the gap is labelled regression', () => {
  assert.ok(existsSync(standard), 'the planning standard exists: 13-source/skill/references/plan.md');
  assert.deepEqual(p2(), [], `${target} conforms`);
});
