/*---
id: K1
guid: 55084f06-fffb-4e8f-8f41-b6f93fa7fd84
verifies: [7385451f-fb02-42b7-82d7-941bf189ea0c, 8d149bb0-4873-4d7c-8d6d-b2afe2706572]
---*/
// no Change content outside 02-changes and no change talk in the solution folders
// RED at PLAN: the standard that this Case checks a package against does not exist yet (G1).
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { k1, standard, target } from '../13-source/skills/kaal-changes/libs/conformance.ts';

test('K1: no Change content outside 02-changes and no change talk in the solution folders', () => {
  assert.ok(existsSync(standard), 'the container standard exists: 13-source/skills/kaal-changes/references/change.md');
  assert.deepEqual(k1(), [], `${target} conforms`);
});
