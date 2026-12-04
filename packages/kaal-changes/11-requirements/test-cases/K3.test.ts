/*---
id: K3
guid: b543c311-85fc-49a5-911e-c7f7ec7c8234
verifies: [44399bc1-697d-4ab8-9681-415757825dae, a0c0f4af-637b-42a0-bc27-deb2019160a4]
---*/
// every element has id and guid, and guids are unique
// RED at PLAN: the standard that this Case checks a package against does not exist yet (G1).
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { k3, standard, target } from './conformance.ts';

test('K3: every element has id and guid, and guids are unique', () => {
  assert.ok(existsSync(standard), 'the container standard exists: 13-source/skill/references/change.md');
  assert.deepEqual(k3(), [], `${target} conforms`);
});
