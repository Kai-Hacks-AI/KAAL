/*---
id: TC11
guid: 064d53d2-01ba-459d-921b-6a4c4f48447b
verifies: [741ed732-4b85-43fe-a443-e87bfc875227]
---*/
// Change Case of C1: it tests the delta and dies with the Change. RED while any target Case for the gap's targets is RED or a target has no Case.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { openGap } from './gap-evidence.ts';

test('G4: the gap is closed', () => {
  assert.deepEqual(openGap(join(import.meta.dirname, 'G4-not-shippable-skill-not-evaluated.md')), []);
});
