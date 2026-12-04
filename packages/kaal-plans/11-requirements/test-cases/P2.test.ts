/*---
id: P2
guid: 710d50bf-f014-4a6d-957a-383437f7bc35
verifies: [af4a1470-50ea-4cbb-8f22-44ad08e7dd06]
---*/
// the Case of every gap is RED on the current state, or the gap is labelled regression
// RED at PLAN: the standard that this Case checks a package against does not exist yet (G1).
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { p2, standard, target } from './conformance.ts';

test('P2: the Case of every gap is RED on the current state, or the gap is labelled regression', () => {
  assert.ok(existsSync(standard), 'the Change standard exists: 13-source/skill/references/change.md');
  assert.deepEqual(p2(), [], `${target} conforms`);
});
