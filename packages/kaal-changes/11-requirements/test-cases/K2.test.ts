/*---
id: K2
guid: 1274065c-96f5-4774-b8e6-62830d362f67
verifies: [342beafc-b62a-4bc0-81a8-3eab76edc331, a0c0f4af-637b-42a0-bc27-deb2019160a4]
---*/
// target Cases are in the solution's test-cases, change-only Cases in the Change
// RED at PLAN: the standard that this Case checks a package against does not exist yet (G1).
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { k2, standard, target } from './conformance.ts';

test('K2: target Cases are in the solution's test-cases, change-only Cases in the Change', () => {
  assert.ok(existsSync(standard), 'the container standard exists: 13-source/skill/references/change.md');
  assert.deepEqual(k2(), [], `${target} conforms`);
});
