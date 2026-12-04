/*---
id: P6
guid: 9fa5ba4e-8d56-4f92-9bb4-745a26cafbe9
verifies: [dc75836f-5aa5-4ccf-9909-651761a11448]
---*/
// every element has id and guid, and guids are unique
// RED at PLAN: the standard that this Case checks a package against does not exist yet (G1).
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { p6, standard, target } from './conformance.ts';

test('P6: every element has id and guid, and guids are unique', () => {
  assert.ok(existsSync(standard), 'the Change standard exists: 13-source/skill/references/change.md');
  assert.deepEqual(p6(), [], `${target} conforms`);
});
