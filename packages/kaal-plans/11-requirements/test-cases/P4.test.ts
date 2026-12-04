/*---
id: P4
guid: 345d54eb-2f2e-4b7c-9917-f0b92ccca0f1
verifies: [393573ea-f2c0-44af-9a55-bdf3210b76c6, cfaa11de-f84d-4aeb-a355-2246f67faa12]
---*/
// no Change content outside 02-changes and no change talk in the solution folders
// RED at PLAN: the standard that this Case checks a package against does not exist yet (G1).
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { p4, standard, target } from './conformance.ts';

test('P4: no Change content outside 02-changes and no change talk in the solution folders', () => {
  assert.ok(existsSync(standard), 'the Change standard exists: 13-source/skill/references/change.md');
  assert.deepEqual(p4(), [], `${target} conforms`);
});
